import { useContext, useEffect, useRef, type JSX, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ReadingNavigationContext } from "../providers/ReadingNavigationProvider";

export { ReadingNavigationProvider } from "../providers/ReadingNavigationProvider";

const naturallyFocusableSelector =
  "a, button, input, select, textarea, option, [contenteditable='true'], [aria-hidden='true'], [role='progressbar']";
const readingFocusSelector = "main h1, main h2, main h3, [data-reading-focus]";

export function AppShell({ children }: { children: ReactNode }) {
  
  const shellRef = useRef<HTMLDivElement>(null);
  const readingNavigation = useContext(ReadingNavigationContext);
  const { enabled: readingMode, toggle } = readingNavigation;
  const wasReadingMode = useRef(false);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const restoreTabStops = () => {
      shell
        .querySelectorAll<HTMLElement>("[data-reading-original-tabindex]")
        .forEach((element) => {
          const original = element.dataset.readingOriginalTabindex;
          if (original === "none") element.removeAttribute("tabindex");
          else if (original !== undefined)
            element.setAttribute("tabindex", original);
          delete element.dataset.readingOriginalTabindex;
        });
    };

    restoreTabStops();

    if (readingMode) {
      shell
        .querySelectorAll<HTMLElement>(readingFocusSelector)
        .forEach((element) => {
          if (element.matches(naturallyFocusableSelector)) return;
          element.dataset.readingOriginalTabindex =
            element.getAttribute("tabindex") ?? "none";
          element.tabIndex = 0;
        });

      if (!wasReadingMode.current) {
        shell
          .querySelector<HTMLElement>("main h1")
          ?.focus({ preventScroll: true });
      }
    }

    wasReadingMode.current = readingMode;

    return restoreTabStops;
  }, [children, readingMode]);

  const navBar = (): JSX.Element => {
    return (
      <nav aria-label="Navegação principal">
        <Link to="/diagnosticos">Meu histórico</Link>
        <button
          className="reading-mode-toggle"
          type="button"
          aria-pressed={readingMode}
          onClick={toggle}
        >
          Navegar por títulos
        </button>
      </nav>
    );
  };

  const footer = (): JSX.Element => {
    return (
      <footer>
        <p>
          Uma orientação inicial baseada nas suas respostas. Não é uma avaliação
          definitiva.
        </p>
      </footer>
    );
  };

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

        {navBar()}
      </header>

      {children}

      {footer()}
    </div>
  );
}
