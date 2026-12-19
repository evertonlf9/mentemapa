import { useState, type FormEvent, type JSX } from "react";
import { Link, useNavigate } from "react-router-dom";
import { studentNameSchema } from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { studentNameKey } from "./studentName";

export function HomePage() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function startDiagnostic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = studentNameSchema.safeParse(name);

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Informe seu nome para continuar.",
      );
      return;
    }
    
    window.sessionStorage.setItem(studentNameKey, parsed.data);
    navigate("/diagnostico");
  }

  function form(): JSX.Element {
    return (
      <form className="start-form" onSubmit={startDiagnostic} noValidate>
        <label className="field-label" htmlFor="student-name">
          Seu nome
        </label>
        <input
          id="student-name"
          className="text-input"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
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

  function aside(): JSX.Element {
    return (
      <aside className="intro-card">
        <div className="illustration" aria-hidden="true">
          ½<span>＋</span>¼<span>＝</span>¾
        </div>
        <p className="eyebrow">SEU PRIMEIRO MAPA</p>
        <h2>Matemática: Frações</h2>
        <p>
          Uma atividade curta para observar como você compreende e usa frações.
        </p>

        <div className="objective">
          <span aria-hidden="true">◎</span>
          <span>
            <b>Seu objetivo</b>
            <br />
            Quero descobrir onde tenho dificuldade
          </span>
        </div>

        <Link className="history-shortcut" to="/diagnosticos">
          Ver meus diagnósticos
        </Link>
      </aside>
    );
  }

  return (
    <AppShell>
      <main className="home page">
        <div className="hero-copy">
          <p className="eyebrow">UM PASSO DE CADA VEZ</p>
          <h1 tabIndex={-1}>Descubra como você está aprendendo.</h1>
          <p className="lead">
            Responda a algumas questões. O MenteMapa identifica indícios de
            dificuldade e sugere próximos passos para estudar.
          </p>

          {form()}

          <p className="small-note">
            Seis questões · Matemática: Frações · Sem cadastro
          </p>
        </div>

        {aside()}
      </main>
    </AppShell>
  );
}
