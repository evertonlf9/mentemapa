import { useEffect, useRef, type JSX, type KeyboardEvent } from "react";
import type { QuestionDto } from "@mentemapa/shared";

type Props = {
  question: QuestionDto;
  index: number;
  optionId: string;
  reasoningId: string;
  optionError?: string;
  reasoningError?: string;
  onOptionChange: (value: string) => void;
  onReasoningChange: (value: string) => void;
};

export function QuestionStep({
  question,
  index,
  optionId,
  reasoningId,
  optionError,
  reasoningError,
  onOptionChange,
  onReasoningChange,
}: Props) {
  const optionRefs = useRef<Array<HTMLInputElement | null>>([]);
  const previousIndex = useRef<number | null>(null);
  const optionErrorId = `question-${index}-option-error`;
  const reasoningErrorId = `question-${index}-reasoning-error`;

  useEffect(() => {
    if (previousIndex.current !== null && previousIndex.current !== index) {
      optionRefs.current[0]?.focus();
    }
    previousIndex.current = index;
  }, [index]);

  function moveOptionFocus(
    event: KeyboardEvent<HTMLInputElement>,
    optionIndex: number,
  ) {
    if (event.key === "Tab") {
      const nextIndex = optionIndex + (event.shiftKey ? -1 : 1);
      if (nextIndex >= 0 && nextIndex < question.options.length) {
        event.preventDefault();
        optionRefs.current[nextIndex]?.focus();
        return;
      }
    }

    const direction =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!direction) return;

    event.preventDefault();
    const nextIndex =
      (optionIndex + direction + question.options.length) %
      question.options.length;
    onOptionChange(question.options[nextIndex].id);
    optionRefs.current[nextIndex]?.focus();
  }

  function selectState(): JSX.Element {
    return (
      <select
        id="reasoning"
        className="text-input"
        value={reasoningId}
        aria-invalid={Boolean(reasoningError)}
        aria-describedby={reasoningError ? reasoningErrorId : undefined}
        onChange={(event) => onReasoningChange(event.target.value)}
      >
        <option value="">Selecione como você pensou</option>
        {question.reasoningOptions.map((reason) => (
          <option key={reason.id} value={reason.id}>
            {reason.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <fieldset className="question-card">
      <legend id="current-question">
        <span className="question-number">{index + 1}</span>
        {question.prompt}
      </legend>
      
      <span className="field-label">Escolha uma resposta</span>
      <p className="keyboard-hint" id="keyboard-radio-help">
        Use as teclas de seta para percorrer as opções. Tab segue para o próximo
        campo.
      </p>

      {question.options.map((option, optionIndex) => (
        <label className="choice" key={option.id}>
          <input
            ref={(element) => {
              optionRefs.current[optionIndex] = element;
            }}
            type="radio"
            name={`question-${question.id}`}
            tabIndex={0}
            value={option.id}
            checked={optionId === option.id}
            aria-invalid={Boolean(optionError)}
            aria-describedby={
              optionError
                ? `${optionErrorId} keyboard-radio-help`
                : "keyboard-radio-help"
            }
            onKeyDown={(event) => moveOptionFocus(event, optionIndex)}
            onChange={() => onOptionChange(option.id)}
          />
          <span>{option.label}</span>
        </label>
      ))}

      {optionError && (
        <p className="field-error" id={optionErrorId} role="alert">
          {optionError}
        </p>
      )}

      <label className="field-label reasoning-label" htmlFor="reasoning">
        Como você chegou a essa resposta?
      </label>

      {selectState()}

      {reasoningError && (
        <p className="field-error" id={reasoningErrorId} role="alert">
          {reasoningError}
        </p>
      )}
    </fieldset>
  );
}
