import type { FormEvent } from "react";

type DiagnosticStartFormProps = {
  name: string;
  error: string;
  onNameChange: (name: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function DiagnosticStartForm({
  name,
  error,
  onNameChange,
  onSubmit,
}: DiagnosticStartFormProps) {
  return (
    <form className="start-form" onSubmit={onSubmit} noValidate>
      <label className="field-label" htmlFor="student-name">
        Seu nome
      </label>
      <input
        id="student-name"
        className="text-input"
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        required
        maxLength={60}
        autoComplete="name"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "student-name-error" : undefined}
        placeholder="Como podemos chamar você?"
      />
      {error && (
        <p className="field-error" id="student-name-error" role="alert">
          {error}
        </p>
      )}
      <button className="button primary" type="submit">
        Começar diagnóstico <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
