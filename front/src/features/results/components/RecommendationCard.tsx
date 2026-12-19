import type { DiagnosticResultDto } from "@mentemapa/shared";

type Recommendation = DiagnosticResultDto["recommendations"][number];

type RecommendationCardProps = {
  recommendation: Recommendation;
  saving: boolean;
  onStatusChange: (
    recommendationId: string,
    status: Recommendation["status"],
  ) => void;
};

export function RecommendationCard({
  recommendation,
  saving,
  onStatusChange,
}: RecommendationCardProps) {
  const isCompleted = recommendation.status === "completed";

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
        disabled={saving}
        aria-busy={saving}
        onClick={() => onStatusChange(recommendation.id, recommendation.status)}
      >
        {saving
          ? isCompleted
            ? "Concluída — salvando…"
            : "Pendente — salvando…"
          : isCompleted
            ? "✓ Concluída — marcar pendente"
            : "Marcar como concluída"}
      </button>
    </article>
  );
}
