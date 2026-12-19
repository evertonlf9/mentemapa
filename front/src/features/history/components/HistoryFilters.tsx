type Props = {
  query: string;
  performance: string;
  recommendationStatus: string;
  onQueryChange: (value: string) => void;
  onPerformanceChange: (value: string) => void;
  onRecommendationStatusChange: (value: string) => void;
};
export function HistoryFilters({
  query,
  performance,
  recommendationStatus,
  onQueryChange,
  onPerformanceChange,
  onRecommendationStatusChange,
}: Props) {
  return (
    <div className="filters">
      <label>
        Buscar diagnósticos
        <input
          className="text-input"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Nome ou tema"
        />
      </label>

      <label>
        Desempenho
        <select
          className="text-input"
          value={performance}
          onChange={(event) => onPerformanceChange(event.target.value)}
        >
          <option value="all">Todos</option>
          <option value="needs-attention">Precisa de atenção</option>
          <option value="developing">Em desenvolvimento</option>
          <option value="strong">Bom</option>
        </select>
      </label>

      <label>
        Atividade recomendada
        <select
          className="text-input"
          value={recommendationStatus}
          onChange={(event) => onRecommendationStatusChange(event.target.value)}
        >
          <option value="all">Todas</option>
          <option value="pending">Pendente</option>
          <option value="completed">Concluída</option>
        </select>
      </label>
    </div>
  );
}
