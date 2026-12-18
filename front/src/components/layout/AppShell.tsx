import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

const readableTextSelector =
  "h1, h2, h3, p, li, small, b, strong, span:not(.question-number), legend, blockquote, dt, dd, .score-number, .history-score";
const interactiveAncestorSelector =
  "a, button, input, select, textarea, label, [contenteditable='true'], [aria-hidden='true'], [role='progressbar']";

export function AppShell({ children }: { children: ReactNode }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [readingMode, setReadingMode] = useState(true);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const restoreTabStops = () => {
      shell
        .querySelectorAll<HTMLElement>("[data-reading-original-tabindex]")
        .forEach((element) => {
          const original = element.dataset.readingOriginalTabindex;
          if (original === "none") element.removeAttribute("tabindex");
          else if (original !== undefined) element.setAttribute("tabindex", original);
          delete element.dataset.readingOriginalTabindex;
        });
    };

    restoreTabStops();
    if (readingMode) {
      shell.querySelectorAll<HTMLElement>(readableTextSelector).forEach((element) => {
        if (
          !element.textContent?.trim() ||
          element.closest(interactiveAncestorSelector)
        ) return;

        element.dataset.readingOriginalTabindex =
          element.getAttribute("tabindex") ?? "none";
        element.tabIndex = 0;
      });
    }

    return restoreTabStops;
  }, [children, readingMode]);

  function toggleReadingMode() {
    const next = !readingMode;
    window.sessionStorage.setItem(
      "mentemapa-reading-mode",
      next ? "on" : "off",
    );
    setReadingMode(next);
  }

  return (
    <div
      className={readingMode ? "app-shell reading-mode" : "app-shell"}
      ref={shellRef}
    >
      <header className="topbar">
        <Link className="brand" to="/" aria-label="MenteMapa, início">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          MenteMapa
        </Link>
        <nav aria-label="Navegação principal">
          <Link to="/diagnosticos">Meu histórico</Link>
          <button
            className="reading-mode-toggle"
            type="button"
            aria-pressed={readingMode}
            onClick={toggleReadingMode}
          >
            Navegar por textos
          </button>
        </nav>
      </header>
      {children}
      <footer>
        <p>
          Uma orientação inicial baseada nas suas respostas. Não é uma avaliação
          definitiva.
        </p>
      </footer>
    </div>
  );
}
