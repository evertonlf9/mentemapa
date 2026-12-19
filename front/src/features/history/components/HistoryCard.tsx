import { Link } from "react-router-dom";
import type { DiagnosticListItemDto } from "@mentemapa/shared";

export function HistoryCard({
  diagnostic,
}: {
  diagnostic: DiagnosticListItemDto;
}) {
  const completed = diagnostic.recommendations.filter(
    (item) => item.status === "completed",
  ).length;
  const pending = diagnostic.recommendations.length - completed;

  return (
    <article className="history-item">
      <span>
        <b>{diagnostic.studentName}</b>

        <small>
          Matemática · Frações ·{" "}
          {new Date(diagnostic.createdAt).toLocaleDateString("pt-BR")}
        </small>

        <small>
          {pending} pendente(s) · {completed} concluída(s)
        </small>
      </span>

      <span className="history-score">
        <strong>{diagnostic.overall.percentage}%</strong>
        <Link to={"/resultado/" + diagnostic.id}>Ver mapa</Link>
      </span>
    </article>
  );
}
