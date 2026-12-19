import { useEffect, useRef, useState, type JSX, type MouseEvent } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import {
  diagnosticAnswerSchema,
  diagnosticSubmissionSchema,
  type DiagnosticSubmission,
} from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { StatusMessage } from "../../components/feedback/StatusMessage";
import { DemoFailureToggle } from "../../components/feedback/DemoFailureToggle";
import { ProgressBar } from "../../components/progress/ProgressBar";
import { QuestionStep } from "./components/QuestionStep";
import {
  type DiagnosticAnswers,
  useDiagnosticSession,
} from "./hooks/useDiagnosticSession";

type FormInput = {
  topic: "fractions";
  studentName: string;
  answers: DiagnosticAnswers;
};

export function DiagnosticPage() {
  const [showExitDialog, setShowExitDialog] = useState(false);
  const exitLinkRef = useRef<HTMLAnchorElement>(null);
  const stayButtonRef = useRef<HTMLButtonElement>(null);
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

  const currentAnswers = watch("answers");
  const session = useDiagnosticSession({ answers: currentAnswers });
  const {
    answerSaveError,
    failNextAnswerSave,
    load,
    loadError,
    loading,
    questions,
    saveAnswer,
    savingAnswer,
    sessionData,
    submitDiagnostic,
    submitError,
    setFailNextAnswerSave,
    setStep,
    step,
  } = session;

  useEffect(() => {
    if (!sessionData) return;
    reset({
      topic: "fractions",
      studentName: sessionData.studentName,
      answers: sessionData.answers,
    });
  }, [reset, sessionData]);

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

  async function saveCurrentAnswerAndContinue() {
    if (!validateAnswer() || savingAnswer) return;
    await saveAnswer(
      getValues("studentName"),
      getValues(("answers." + step) as "answers.0"),
    );
  }

  function loadingStatusMessage(): JSX.Element | null {
    if (loading) {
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
    }
    return null;
  }

  function errorStatusMessage(): JSX.Element {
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
  }

  const loadingState = loadingStatusMessage();
  if (loadingState) return loadingState;

  if (loadError || questions.length === 0) {
    return errorStatusMessage();
  }

  const question = questions[step];
  if (!question) return errorStatusMessage();
  const answerErrors = errors.answers?.[step];
  const optionId = watch(
    ("answers." + step + ".optionId") as FieldPath<FormInput>,
  ) as string;
  const reasoningId = watch(
    ("answers." + step + ".reasoningId") as FieldPath<FormInput>,
  ) as string;

  function formState(): JSX.Element | null {
    return (
      <form onSubmit={handleSubmit(submitDiagnostic)} noValidate>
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

        <DemoFailureToggle
          checked={failNextAnswerSave}
          disabled={savingAnswer}
          label="Simular falha ao salvar esta resposta"
          onChange={setFailNextAnswerSave}
        />

        {answerSaveError && (
          <p className="alert" role="alert">
            {answerSaveError}
          </p>
        )}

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
              disabled={savingAnswer}
              onClick={() => void saveCurrentAnswerAndContinue()}
            >
              {savingAnswer ? "Salvando…" : "Próxima →"}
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
    );
  }

  function exitDialogState(): JSX.Element | null {
    if (showExitDialog) {
      return (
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
      );
    }
    return null;
  }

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
        <h1 tabIndex={-1}>Vamos entender seu raciocínio</h1>
        <p className="lead">
          Responda no seu ritmo. Não há resposta certa ou errada antes de
          concluir.
        </p>

        {formState()}

        {exitDialogState()}
      </main>
    </AppShell>
  );
}
