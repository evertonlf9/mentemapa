import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import {
  diagnosticAnswerSchema,
  diagnosticSubmissionSchema,
  type DiagnosticSubmission,
} from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { StatusMessage } from "../../components/feedback/StatusMessage";
import { DiagnosticQuestionForm } from "./components/DiagnosticQuestionForm";
import { ExitDiagnosticDialog } from "./components/ExitDiagnosticDialog";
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
  const {
    register,
    handleSubmit,
    getValues,
    control,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, DiagnosticSubmission>({
    resolver: zodResolver(diagnosticSubmissionSchema),
    defaultValues: { topic: "fractions", studentName: "", answers: [] },
  });

  const answers = useWatch({ control, name: "answers" }) ?? [];
  const session = useDiagnosticSession({ answers });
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
    const hasAnswers = getValues("answers").some(
      (answer) => answer.optionId || answer.reasoningId,
    );
    if (!hasAnswers) return;
    event.preventDefault();
    setShowExitDialog(true);
  }

  function validateAnswer(): boolean {
    const answer = getValues(("answers." + step) as "answers.0");
    const parsedAnswer = diagnosticAnswerSchema.safeParse(answer);
    if (parsedAnswer.success) {
      clearErrors(("answers." + step + ".optionId") as FieldPath<FormInput>);
      clearErrors(("answers." + step + ".reasoningId") as FieldPath<FormInput>);
      return true;
    }

    const issue = parsedAnswer.error.issues[0];
    const field = issue?.path[0] === "reasoningId" ? "reasoningId" : "optionId";
    setError(("answers." + step + "." + field) as FieldPath<FormInput>, {
      type: "schema",
      message: issue?.message ?? "Revise sua resposta.",
    });
    return false;
  }

  function updateAnswer(field: "optionId" | "reasoningId", value: string) {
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

  if (loadError || questions.length === 0) {
    return (
      <AppShell>
        <main className="page narrow">
          <Link to="/" className="back-link">
            ← Voltar ao início
          </Link>
          <StatusMessage
            title="Não foi possível abrir o diagnóstico"
            message={loadError || "As questões ainda não estão disponíveis."}
            action={{ label: "Tentar novamente", onClick: load }}
          />
        </main>
      </AppShell>
    );
  }

  const question = questions[step];
  if (!question) {
    return (
      <AppShell>
        <main className="page narrow">
          <StatusMessage
            title="Questão indisponível"
            message="Não encontramos esta etapa do diagnóstico. Tente recarregar."
            action={{ label: "Tentar novamente", onClick: load }}
          />
        </main>
      </AppShell>
    );
  }

  const answerErrors = errors.answers?.[step];
  const currentAnswer = answers[step];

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

        <DiagnosticQuestionForm
          nameRegistration={register("studentName")}
          nameError={errors.studentName?.message}
          question={question}
          questionIndex={step}
          questionCount={questions.length}
          optionId={currentAnswer?.optionId ?? ""}
          reasoningId={currentAnswer?.reasoningId ?? ""}
          optionError={answerErrors?.optionId?.message}
          reasoningError={answerErrors?.reasoningId?.message}
          answerSaveError={answerSaveError}
          submitError={submitError}
          savingAnswer={savingAnswer}
          isSubmitting={isSubmitting}
          failNextAnswerSave={failNextAnswerSave}
          onSubmit={handleSubmit(submitDiagnostic)}
          onOptionChange={(value) => updateAnswer("optionId", value)}
          onReasoningChange={(value) => updateAnswer("reasoningId", value)}
          onFailNextAnswerSaveChange={setFailNextAnswerSave}
          onPrevious={() => setStep((current) => current - 1)}
          onNext={() => void saveCurrentAnswerAndContinue()}
        />

        {showExitDialog && (
          <ExitDiagnosticDialog
            onStay={() => {
              setShowExitDialog(false);
              exitLinkRef.current?.focus();
            }}
            onExit={() => setShowExitDialog(false)}
          />
        )}
      </main>
    </AppShell>
  );
}
