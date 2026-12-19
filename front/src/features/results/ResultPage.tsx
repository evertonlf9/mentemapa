import { Link, useParams } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell";
import { StatusMessage } from "../../components/feedback/StatusMessage";
import { DemoFailureToggle } from "../../components/feedback/DemoFailureToggle";
import { useDiagnosticResult } from "./hooks/useDiagnosticResult";
import { RecommendationCard } from "./components/RecommendationCard";
import { ResultScoreCard } from "./components/ResultScoreCard";
import { ResultSkillsList } from "./components/ResultSkillsList";

export function ResultPage() {
  const { diagnosticId = "" } = useParams();
  const {
    error,
    failNext,
    loading,
    notFound,
    notice,
    result,
    retry,
    savingProgress,
    setFailNext,
    updateProgress,
  } = useDiagnosticResult(diagnosticId);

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

  if (error || !result) {
    return (
      <AppShell>
        <main className="page narrow">
          <Link to="/diagnosticos" className="back-link">
            ← Meu histórico
          </Link>
          <StatusMessage
            title={
              notFound ? "Diagnóstico não encontrado" : "Resultado indisponível"
            }
            message={error || "Não encontramos este diagnóstico."}
            action={{ label: "Tentar novamente", onClick: retry }}
          />
        </main>
      </AppShell>
    );
  }

  const recommendation = result.recommendations[0];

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

        <ResultScoreCard result={result} />

        <h2>Habilidades observadas</h2>
        <ResultSkillsList skills={result.skills} />

        <h2>Pontos fortes</h2>
        {result.strengths.length > 0 ? (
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

        {result.difficulties.length > 0 && (
          <>
            <h2>Onde vale a pena praticar</h2>
            <ul className="evidence-list">
              {result.difficulties.map((difficulty, index) => (
                <li key={`${difficulty.title}-${index}`}>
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
        <DemoFailureToggle
          checked={failNext}
          disabled={savingProgress}
          label="Simular falha na próxima gravação (demonstração)"
          onChange={setFailNext}
        />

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

        {recommendation && (
          <RecommendationCard
            recommendation={recommendation}
            saving={savingProgress}
            onStatusChange={(id, status) => void updateProgress(id, status)}
          />
        )}

        <div className="step-actions">
          <Link className="button secondary" to="/diagnosticos">
            Ver histórico
          </Link>
          <Link className="button primary" to="/diagnostico">
            Fazer novo diagnóstico →
          </Link>
        </div>
      </main>
    </AppShell>
  );
}
