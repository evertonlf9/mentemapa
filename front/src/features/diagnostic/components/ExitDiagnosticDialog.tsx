import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

type ExitDiagnosticDialogProps = {
  onStay: () => void;
  onExit: () => void;
};

export function ExitDiagnosticDialog({ onStay, onExit }: ExitDiagnosticDialogProps) {
  const stayButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    stayButtonRef.current?.focus();
  }, []);

  return (
    <div className="dialog-backdrop">
      <section
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-dialog-title"
        aria-describedby="exit-dialog-description"
      >
        <h2 id="exit-dialog-title">Sair do diagnóstico?</h2>
        <p id="exit-dialog-description">
          Suas respostas ainda não foram enviadas. Se sair agora, você perderá
          o progresso desta sessão.
        </p>
        <div className="step-actions">
          <button
            ref={stayButtonRef}
            className="button secondary"
            type="button"
            onClick={onStay}
          >
            Continuar respondendo
          </button>
          <Link className="button primary" to="/" onClick={onExit}>
            Sair e descartar
          </Link>
        </div>
      </section>
    </div>
  );
}
