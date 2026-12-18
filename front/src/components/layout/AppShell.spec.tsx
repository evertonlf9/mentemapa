import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { AppShell, ReadingNavigationProvider } from "./AppShell";

function renderShell() {
  return render(
    <MemoryRouter>
      <ReadingNavigationProvider>
        <AppShell>
          <main>
            <h1>Título da página</h1>
            <h2 data-testid="reading-subheading">Subtítulo da página</h2>
            <p data-testid="reading-text">Texto de leitura</p>
            <label data-testid="reading-label">Rótulo do campo</label>
            <div data-testid="reading-plain-text">
              Texto em contêiner simples
            </div>
            <button type="button">Ação da página</button>
          </main>
        </AppShell>
      </ReadingNavigationProvider>
    </MemoryRouter>,
  );
}

describe("AppShell reading navigation", () => {
  afterEach(cleanup);

  it("keeps static copy out of Tab order and focuses headings only after activation", async () => {
    const user = userEvent.setup();
    const view = renderShell();
    const toggle = screen.getByRole("button", { name: "Navegar por títulos" });
    const text = screen.getByTestId("reading-text");
    const subheading = screen.getByTestId("reading-subheading");
    const label = screen.getByTestId("reading-label");
    const plainText = screen.getByTestId("reading-plain-text");

    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(text).not.toHaveAttribute("tabindex");
    expect(subheading).not.toHaveAttribute("tabindex");
    expect(label).not.toHaveAttribute("tabindex");
    expect(plainText).not.toHaveAttribute("tabindex");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(text).not.toHaveAttribute("tabindex");
    expect(subheading).toHaveAttribute("tabindex", "0");
    expect(label).not.toHaveAttribute("tabindex");
    expect(plainText).not.toHaveAttribute("tabindex");
    expect(
      screen.getByRole("heading", { name: "Título da página" }),
    ).toHaveFocus();
    await user.keyboard("{Tab}");
    expect(subheading).toHaveFocus();
    await user.keyboard("{Tab}");
    expect(
      screen.getByRole("button", { name: "Ação da página" }),
    ).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(subheading).toHaveFocus();

    view.unmount();
    renderShell();
    expect(
      screen.getByRole("button", { name: "Navegar por títulos" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("reading-text")).not.toHaveAttribute("tabindex");
  });

  it("keeps text navigation enabled while moving between pages", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/one"]}>
        <ReadingNavigationProvider>
          <Routes>
            <Route
              path="/one"
              element={
                <AppShell>
                  <main>
                    <h1>Página um</h1>
                    <p>Texto um</p>
                    <Link to="/two">Ir para página dois</Link>
                  </main>
                </AppShell>
              }
            />
            <Route
              path="/two"
              element={
                <AppShell>
                  <main>
                    <h1>Página dois</h1>
                    <p data-testid="second-page-text">Texto dois</p>
                  </main>
                </AppShell>
              }
            />
          </Routes>
        </ReadingNavigationProvider>
      </MemoryRouter>,
    );
    await user.click(
      screen.getByRole("button", { name: "Navegar por títulos" }),
    );
    await user.click(screen.getByRole("link", { name: "Ir para página dois" }));
    expect(
      screen.getByRole("button", { name: "Navegar por títulos" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("second-page-text")).not.toHaveAttribute(
      "tabindex",
    );
    expect(
      screen.getByRole("heading", { name: "Página dois" }),
    ).toHaveAttribute("tabindex", "0");
  });
});
