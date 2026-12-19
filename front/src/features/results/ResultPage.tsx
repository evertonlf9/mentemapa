import { useEffect, useRef, useState, type JSX } from "react";
import { Link, useParams } from "react-router-dom";
import type { DiagnosticResultDto } from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { StatusMessage } from "../../components/feedback/StatusMessage";
import { DemoFailureToggle } from "../../components/feedback/DemoFailureToggle";
import { apiClient, ApiError } from "../../infrastructure/http/apiClient";

export function ResultPage() {
  
  const { diagnosticId = "" } = useParams();
  const [result, setResult] = useState<DiagnosticResultDto | null>(null);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failNext, setFailNext] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const savingProgressRef = useRef(false);
  const [notice, setNotice] = useState("");
  const [retryCount, setRetryCount] = useState(0);


  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setNotFound(false);

    apiClient
      .getDiagnostic(diagnosticId, controller.signal)
      .then(setResult)
      .catch((problem: unknown) => {

        if (!controller.signal.aborted) {
          setError(
            problem instanceof Error
              ? problem.message
              : "Não foi possível carregar o resultado.",
          );
          setNotFound(problem instanceof ApiError && problem.status === 404);
        }

      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();

  }, [diagnosticId, retryCount]);

  function loaadingState(): JSX.Element | null {
    if (loading) {
      return (
        <AppShell>
          <main className="page">
            <StatusMessage
              title="Carregando seu mapa"
              message="Estamos organizando suas respostas…"
            />
          </main>
        </AppShell>
      );
    }

    return null;
  }

  function errorState(): JSX.Element | null {
    if (error || !result) {
      return (
        <AppShell>
          <main className="page narrow">
            <Link to="/diagnosticos" className="back-link">
              ← Meu histórico
            </Link>
            <StatusMessage
              title={
                notFound
                  ? "Diagnóstico não encontrado"
                  : "Resultado indisponível"
              }
              message={error || "Não encontramos este diagnóstico."}
              action={{
                label: "Tentar novamente",
                onClick: () => setRetryCount((value) => value + 1),
              }}
            />
          </main>
        </AppShell>
      );
    }

    return null
  }

  async function updateProgress(
    recommendationId: string,
    oldStatus: "pending" | "completed",
  ) {
    if (!result || savingProgressRef.current) return;
    savingProgressRef.current = true;
    const nextStatus = oldStatus === "completed" ? "pending" : "completed";
    const previousResult = result;

    setSavingProgress(true);
    setNotice("");
    setResult({
      ...result,
      recommendations: result.recommendations.map((item) =>
        item.id === recommendationId ? { ...item, status: nextStatus } : item,
      ),
    });

    try {
      await apiClient.updateRecommendation(
        result.id,
        recommendationId,
        nextStatus,
        failNext,
      );
      setFailNext(false);
      setNotice("Progresso salvo.");
    } catch (problem) {
      setResult({
        ...previousResult,
        recommendations: previousResult.recommendations.map((item) =>
          item.id === recommendationId ? { ...item, status: oldStatus } : item,
        ),
      });

      setFailNext(false);
      setNotice(
        problem instanceof Error
          ? problem.message + " O estado anterior foi restaurado."
          : "Não foi possível salvar. O estado anterior foi restaurado.",
      );
    } finally {
      savingProgressRef.current = false;
      setSavingProgress(false);
    }
  }

  loaadingState();

  errorState();

  if (!result) return <></>;

  const levelLabel =
    result.overall.level === "strong"
      ? "Bom começo"
      : result.overall.level === "developing"
        ? "Em desenvolvimento"
        : "Vale praticar mais";
  const recommendation = result.recommendations[0];

  function links(): JSX.Element {
    return (
      <div className="step-actions">
        <Link className="button secondary" to="/diagnosticos">
          Ver histórico
        </Link>
        <Link className="button primary" to="/diagnostico">
          Fazer novo diagnóstico →
        </Link>
      </div>
    );
  }

  function skillsResult(): JSX.Element {
    return (
      <div className="skill-list">
        {result?.skills.map((skill) => (
          <article className="skill-card" key={skill.group}>
            <div className="skill-head">
              <b>{skill.title}</b>
              <span>
                {skill.correct} de {skill.total} questões
              </span>
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-label={skill.title}
              aria-valuemin={0}
              aria-valuemax={skill.total}
              aria-valuenow={skill.correct}
            >
              <span style={{ width: skill.percentage + "%" }} />
            </div>
            <small>
              {skill.level === "strong"
                ? "Ponto forte observado"
                : skill.level === "developing"
                  ? "Em desenvolvimento"
                  : "Pode se beneficiar de mais prática"}
            </small>
          </article>
        ))}
      </div>
    );
  }

  function recommendationSection(): JSX.Element | null {
    if (recommendation) {
      return (
        <article className="recommendation">
          <span className="eyebrow">
            CERCA DE {recommendation.estimatedMinutes} MIN
          </span>

          <h3>{recommendation.title}</h3>
          <p>{recommendation.rationale}</p>
          <ol>
            {recommendation.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <button
            className="button secondary"
            type="button"
            disabled={savingProgress}
            onClick={() =>
              void updateProgress(recommendation.id, recommendation.status)
            }
          >
            {savingProgress
              ? recommendation.status === "completed"
                ? "Concluída — salvando…"
                : "Pendente — salvando…"
              : recommendation.status === "completed"
                ? "✓ Concluída — marcar pendente"
                : "Marcar como concluída"}
          </button>
        </article>
      );
    }
    return null;
  }

  function environmentState(): JSX.Element | null {
    return (
      <DemoFailureToggle
        checked={failNext}
        disabled={savingProgress}
        label="Simular falha na próxima gravação (demonstração)"
        onChange={setFailNext}
      />
    );
  }

  function scoreCard(): JSX.Element {
    return (
      <section className="score-card">
        <div className="score-number">
          {result?.overall.percentage}
          <small>%</small>
        </div>
        <div>
          <h2>
            {result?.overall.correct} acertos de {result?.overall.total}
          </h2>
          <p>{levelLabel}. Uma orientação inicial baseada em seis questões.</p>
        </div>
      </section>
    );
  }

  return (
    <AppShell>
      <main className="page narrow">
        <Link to="/diagnosticos" className="back-link">
          ← Ver histórico
        </Link>
        <p className="eyebrow">SEU MAPA DE APRENDIZAGEM</p>
        <h1 tabIndex={-1}>
          Um começo para seguir aprendendo, {result.studentName}.
        </h1>
        <p className="small-note">
          Matemática · Frações ·{" "}
          {new Date(result.createdAt).toLocaleDateString("pt-BR")}
        </p>

        {scoreCard()}

        <h2>Habilidades observadas</h2>

        {skillsResult()}

        <h2>Pontos fortes</h2>
        {result.strengths.length ? (
          <ul className="evidence-list">
            {result.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        ) : (
          <p className="supporting-copy">
            Este diagnóstico ainda não mostrou um ponto forte consistente.
            Continue praticando.
          </p>
        )}

        {!!result.difficulties.length && (
          <>
            <h2>Onde vale a pena praticar</h2>
            <ul className="evidence-list">
              {result.difficulties.map((difficulty, index) => (
                <li key={difficulty.title + index}>
                  <b>{difficulty.title}</b>
                  <p>
                    Nas respostas deste diagnóstico, apareceu um indício:{" "}
                    {difficulty.evidence}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}

        <h2>Sua próxima atividade</h2>
        {environmentState()}

        {notice && (
          <p role="status" className="notice">
            {notice}
          </p>
        )}

        {savingProgress && (
          <p role="status" aria-live="polite" className="notice">
            Salvando o progresso…
          </p>
        )}

        {recommendationSection()}
        {links()}
      </main>
    </AppShell>
  );
}

