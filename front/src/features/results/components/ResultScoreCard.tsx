import type { DiagnosticResultDto } from "@mentemapa/shared";

export function ResultScoreCard({
  result,
}: {
  result: DiagnosticResultDto;
}) {
  const levelLabel =
    result.overall.level === "strong"
      ? "Bom começo"
      : result.overall.level === "developing"
        ? "Em desenvolvimento"
        : "Vale praticar mais";

  return (
    <section className="score-card">
      <div className="score-number">
        {result.overall.percentage}
        <small>%</small>
      </div>
      <div>
        <h2>
          {result.overall.correct} acertos de {result.overall.total}
        </h2>
        <p>{levelLabel}. Uma orientação inicial baseada em seis questões.</p>
      </div>
    </section>
  );
}
