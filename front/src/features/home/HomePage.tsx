import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { studentNameSchema } from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { DiagnosticStartForm } from "./components/DiagnosticStartForm";
import { HomeIntroCard } from "./components/HomeIntroCard";
import { studentNameKey } from "./studentName";

export function HomePage() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function startDiagnostic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedName = studentNameSchema.safeParse(name);

    if (!parsedName.success) {
      setError(
        parsedName.error.issues[0]?.message ??
          "Informe seu nome para continuar.",
      );
      return;
    }

    window.sessionStorage.setItem(studentNameKey, parsedName.data);
    navigate("/diagnostico");
  }

  function updateName(value: string) {
    setName(value);
    if (error) setError("");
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
          <DiagnosticStartForm
            name={name}
            error={error}
            onNameChange={updateName}
            onSubmit={startDiagnostic}
          />
          <p className="small-note">
            Seis questões · Matemática: Frações · Sem cadastro
          </p>
        </div>
        <HomeIntroCard />
      </main>
    </AppShell>
  );
}
