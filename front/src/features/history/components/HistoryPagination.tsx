type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};
export function HistoryPagination({ page, totalPages, onPageChange }: Props) {
  return (
    <nav className="pagination" aria-label="Paginação do histórico">
      <button
        className="button secondary"
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        ← Anterior
      </button>

      <span>
        Página {page} de {Math.max(1, totalPages)}
      </span>

      <button
        className="button secondary"
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Próxima →
      </button>
    </nav>
  );
}
