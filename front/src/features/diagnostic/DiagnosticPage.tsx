import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import {
  diagnosticAnswerSchema,
  diagnosticSubmissionSchema,
  studentNameSchema,
  type DiagnosticSubmission,
  type QuestionDto,
} from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { StatusMessage } from "../../components/feedback/StatusMessage";
import { ProgressBar } from "../../components/progress/ProgressBar";
import { ApiError, apiClient } from "../../infrastructure/http/apiClient";
import { studentNameKey } from "../home/studentName";
import { QuestionStep } from "./components/QuestionStep";

type FormInput = {
  topic: "fractions";
  studentName: string;
  answers: { questionId: string; optionId: string; reasoningId: string }[];
};

export function DiagnosticPage() {
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [showExitDialog, setShowExitDialog] = useState(false);
  const exitLinkRef = useRef<HTMLAnchorElement>(null);
  const stayButtonRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const {
    register,
    handleSubmit,
    getValues,
    watch,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, DiagnosticSubmission>({
    resolver: zodResolver(diagnosticSubmissionSchema),
    defaultValues: { topic: "fractions", studentName: "", answers: [] },
  });

  async function load(signal?: AbortSignal) {
    setLoading(true);
    setLoadError("");
    const parsedName = studentNameSchema.safeParse(
      window.sessionStorage.getItem(studentNameKey),
    );
    if (!parsedName.success) {
      navigate("/", { replace: true });
      setLoading(false);
      return;
    }
    try {
      const response = await apiClient.getQuestions(signal);
      if (signal?.aborted) return;
      setQuestions(response.questions);
      reset({
        topic: "fractions",
        studentName: parsedName.data,
        answers: response.questions.map((question) => ({
          questionId: question.id,
          optionId: "",
          reasoningId: "",
        })),
      });
    } catch (problem) {
      if (!signal?.aborted)
        setLoadError(
          problem instanceof Error
            ? problem.message
            : "Não foi possível carregar as questões.",
        );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!loading && !loadError && questions.length > 0) {
      titleRef.current?.focus();
    }
  }, [loading, loadError, questions.length]);
  function confirmExit(event: MouseEvent<HTMLAnchorElement>) {
    const unfinished = getValues("answers").some(
      (answer) => answer.optionId || answer.reasoningId,
    );
    if (unfinished) {
      event.preventDefault();
      setShowExitDialog(true);
    }
  }

  useEffect(() => {
    if (showExitDialog) stayButtonRef.current?.focus();
  }, [showExitDialog]);

  function validateAnswer(): boolean {
    const answer = getValues(("answers." + step) as "answers.0");
    const parsed = diagnosticAnswerSchema.safeParse(answer);
    if (parsed.success) {
      clearErrors(("answers." + step + ".optionId") as FieldPath<FormInput>);
      clearErrors(("answers." + step + ".reasoningId") as FieldPath<FormInput>);
      return true;
    }
    const issue = parsed.error.issues[0];
    const field = issue?.path[0] === "reasoningId" ? "reasoningId" : "optionId";
    setError(("answers." + step + "." + field) as FieldPath<FormInput>, {
      type: "schema",
      message: issue?.message ?? "Revise sua resposta.",
    });
    return false;
  }

  function setAnswer(field: "optionId" | "reasoningId", value: string) {
    const path = ("answers." + step + "." + field) as FieldPath<FormInput>;
    setValue(path, value, { shouldDirty: true, shouldTouch: true });
    clearErrors(path);
  }

  async function submit(values: DiagnosticSubmission) {
    setSubmitError("");
    try {
      const result = await apiClient.createDiagnostic({
        ...values,
        studentName: values.studentName.trim(),
      });
      navigate("/resultado/" + result.id);
    } catch (problem) {
      setSubmitError(
        problem instanceof ApiError
          ? problem.message
          : "Não foi possível enviar suas respostas. Tente novamente.",
      );
    }
  }

  if (loading)
    return (
      <AppShell>
        <main className="page">
          <StatusMessage
            title="Carregando questões"
            message="Estamos preparando seu diagnóstico…"
          />
        </main>
      </AppShell>
    );
  if (loadError || questions.length === 0)
    return (
      <AppShell>
        <main className="page narrow">
          <Link to="/" className="back-link">
            ← Voltar ao início
          </Link>
          <StatusMessage
            title="Não foi possível abrir o diagnóstico"
            message={loadError || "As questões ainda não estão disponíveis."}
            action={{ label: "Tentar novamente", onClick: () => void load() }}
          />
        </main>
      </AppShell>
    );

  const question = questions[step];
  const answerErrors = errors.answers?.[step];
  const optionId = watch(
    ("answers." + step + ".optionId") as FieldPath<FormInput>,
  ) as string;
  const reasoningId = watch(
    ("answers." + step + ".reasoningId") as FieldPath<FormInput>,
  ) as string;

  return (
    <AppShell>
      <main className="page narrow">
        <Link
          ref={exitLinkRef}
          to="/"
          className="back-link"
          onClick={confirmExit}
        >
          ← Sair do diagnóstico
        </Link>
        <p className="eyebrow">MATEMÁTICA · FRAÇÕES</p>
        <h1 ref={titleRef} tabIndex={-1}>
          Vamos entender seu raciocínio
        </h1>
        <p className="lead">
          Responda no seu ritmo. Não há resposta certa ou errada antes de
          concluir.
        </p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <label className="field-label" htmlFor="student-name">
            Seu nome
          </label>
          <input
            id="student-name"
            className="text-input"
            readOnly
            required
            maxLength={60}
            aria-invalid={Boolean(errors.studentName)}
            aria-describedby={
              errors.studentName ? "diagnostic-name-error" : undefined
            }
            {...register("studentName")}
          />
          {errors.studentName?.message && (
            <p className="field-error" id="diagnostic-name-error" role="alert">
              {errors.studentName.message}
            </p>
          )}
          <div className="question-progress" aria-live="polite">
            <span>
              Questão {step + 1} de {questions.length}
            </span>
            <span>{Math.round(((step + 1) / questions.length) * 100)}%</span>
          </div>
          <ProgressBar
            value={step + 1}
            max={questions.length}
            label="Progresso do diagnóstico"
          />
          <QuestionStep
            question={question}
            index={step}
            optionId={optionId || ""}
            reasoningId={reasoningId || ""}
            optionError={answerErrors?.optionId?.message}
            reasoningError={answerErrors?.reasoningId?.message}
            onOptionChange={(value) => setAnswer("optionId", value)}
            onReasoningChange={(value) => setAnswer("reasoningId", value)}
          />
          {submitError && (
            <p className="alert" role="alert" tabIndex={-1}>
              {submitError}
            </p>
          )}
          <div className="step-actions">
            {step > 0 ? (
              <button
                className="button secondary"
                type="button"
                onClick={() => setStep((value) => value - 1)}
              >
                ← Anterior
              </button>
            ) : (
              <span />
            )}
            {step < questions.length - 1 ? (
              <button
                className="button primary"
                type="button"
                onClick={() => {
                  if (validateAnswer()) setStep((value) => value + 1);
                }}
              >
                Próxima →
              </button>
            ) : (
              <button
                className="button primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Preparando seu mapa…" : "Ver meu mapa →"}
              </button>
            )}
          </div>
        </form>
        
        {showExitDialog && (
          <div className="dialog-backdrop">
            <section
              className="confirm-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="exit-dialog-title"
              aria-describedby="exit-dialog-description"
            >
              <h2 id="exit-dialog-title">Sair do diagnóstico?</h2>
              <p id="exit-dialog-description">
                Suas respostas ainda não foram enviadas. Se sair agora, você
                perderá o progresso desta sessão.
              </p>
              <div className="step-actions">
                <button
                  ref={stayButtonRef}
                  className="button secondary"
                  type="button"
                  onClick={() => {
                    setShowExitDialog(false);
                    exitLinkRef.current?.focus();
                  }}
                >
                  Continuar respondendo
                </button>
                <Link
                  className="button primary"
                  to="/"
                  onClick={() => setShowExitDialog(false)}
                >
                  Sair e descartar
                </Link>
              </div>
            </section>
          </div>
        )}
      </main>
    </AppShell>
  );
}
