export function StatusMessage({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <section className="state-card" aria-live="polite">

      <h2 data-route-focus tabIndex={-1}>
        {title}
      </h2>
      <p>{message}</p>

      {action && (
        <button
          className="button secondary"
          type="button"
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
      
    </section>
  );
}
