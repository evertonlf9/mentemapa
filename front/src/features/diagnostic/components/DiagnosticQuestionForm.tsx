import type { FormEventHandler } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { QuestionDto } from "@mentemapa/shared";
import { DemoFailureToggle } from "../../../components/feedback/DemoFailureToggle";
import { ProgressBar } from "../../../components/progress/ProgressBar";
import { QuestionStep } from "./QuestionStep";

type DiagnosticQuestionFormProps = {
  nameRegistration: UseFormRegisterReturn<"studentName">;
  nameError?: string;
  question: QuestionDto;
  questionIndex: number;
  questionCount: number;
  optionId: string;
  reasoningId: string;
  optionError?: string;
  reasoningError?: string;
  answerSaveError: string;
  submitError: string;
  savingAnswer: boolean;
  isSubmitting: boolean;
  failNextAnswerSave: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onOptionChange: (value: string) => void;
  onReasoningChange: (value: string) => void;
  onFailNextAnswerSaveChange: (checked: boolean) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function DiagnosticQuestionForm({
  nameRegistration,
  nameError,
  question,
  questionIndex,
  questionCount,
  optionId,
  reasoningId,
  optionError,
  reasoningError,
  answerSaveError,
  submitError,
  savingAnswer,
  isSubmitting,
  failNextAnswerSave,
  onSubmit,
  onOptionChange,
  onReasoningChange,
  onFailNextAnswerSaveChange,
  onPrevious,
  onNext,
}: DiagnosticQuestionFormProps) {
  const isLastQuestion = questionIndex === questionCount - 1;

  return (
    <form onSubmit={onSubmit} noValidate>
      <label className="field-label" htmlFor="student-name">
        Seu nome
      </label>
      <input
        id="student-name"
        className="text-input"
        readOnly
        required
        maxLength={60}
        aria-invalid={Boolean(nameError)}
        aria-describedby={nameError ? "diagnostic-name-error" : undefined}
        {...nameRegistration}
      />
      {nameError && (
        <p className="field-error" id="diagnostic-name-error" role="alert">
          {nameError}
        </p>
      )}

      <div className="question-progress" aria-live="polite">
        <span>
          Questão {questionIndex + 1} de {questionCount}
        </span>
        <span>{Math.round(((questionIndex + 1) / questionCount) * 100)}%</span>
      </div>
      <ProgressBar
        value={questionIndex + 1}
        max={questionCount}
        label="Progresso do diagnóstico"
      />
      <QuestionStep
        question={question}
        index={questionIndex}
        optionId={optionId}
        reasoningId={reasoningId}
        optionError={optionError}
        reasoningError={reasoningError}
        onOptionChange={onOptionChange}
        onReasoningChange={onReasoningChange}
      />

      <DemoFailureToggle
        checked={failNextAnswerSave}
        disabled={savingAnswer}
        label="Simular falha ao salvar esta resposta"
        onChange={onFailNextAnswerSaveChange}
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
        {questionIndex > 0 ? (
          <button
            className="button secondary"
            type="button"
            onClick={onPrevious}
          >
            ← Anterior
          </button>
        ) : (
          <span />
        )}
        {isLastQuestion ? (
          <button
            className="button primary"
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Preparando seu mapa…" : "Ver meu mapa →"}
          </button>
        ) : (
          <button
            className="button primary"
            type="button"
            disabled={savingAnswer}
            aria-busy={savingAnswer}
            onClick={onNext}
          >
            {savingAnswer ? "Salvando…" : "Próxima →"}
          </button>
        )}
      </div>
    </form>
  );
}
