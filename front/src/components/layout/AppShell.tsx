import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="MenteMapa, início">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          MenteMapa
        </Link>
        <nav aria-label="Navegação principal">
          <Link to="/diagnosticos">Meu histórico</Link>
        </nav>
      </header>
      {children}
      <footer>
        Uma orientação inicial baseada nas suas respostas. Não é uma avaliação
        definitiva.
      </footer>
    </div>
  );
}
