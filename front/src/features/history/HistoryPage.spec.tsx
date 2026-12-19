import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import type { PaginatedDiagnosticsDto } from "@mentemapa/shared";
import { HistoryPage } from "./HistoryPage";
import { apiClient } from "../../infrastructure/http/apiClient";

const empty: PaginatedDiagnosticsDto = {
  items: [],
  meta: { page: 1, limit: 5, total: 0, totalPages: 0, totalAvailable: 0 },
};
function LocationProbe() {
  const location = useLocation();
  return (
    <output data-testid="url">{location.pathname + location.search}</output>
  );
}
function renderHistory(initial = "/diagnosticos") {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <LocationProbe />
      <Routes>
        <Route path="/diagnosticos" element={<HistoryPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("HistoryPage", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("aguarda 500 ms sem digitação antes de buscar no backend", async () => {
    vi.useFakeTimers();
    const listDiagnostics = vi
      .spyOn(apiClient, "listDiagnostics")
      .mockResolvedValue(empty);
    renderHistory();

    fireEvent.change(screen.getByLabelText("Buscar diagnósticos"), {
      target: { value: "bia" },
    });
    expect(listDiagnostics).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(499);
    });
    expect(listDiagnostics).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(listDiagnostics).toHaveBeenCalledTimes(2);
    expect(listDiagnostics).toHaveBeenLastCalledWith(
      "q=bia",
      expect.anything(),
    );
    vi.useRealTimers();
  });

  it("reflete filtros na URL e restaura filtros quando a navegação retorna", async () => {
    const user = userEvent.setup();
    vi.spyOn(apiClient, "listDiagnostics").mockResolvedValue(empty);
    renderHistory("/diagnosticos?performance=developing");
    await screen.findByText("Você ainda não tem diagnósticos");
    expect(screen.getByLabelText("Desempenho")).toHaveValue("developing");
    await user.selectOptions(
      screen.getByLabelText("Atividade recomendada"),
      "pending",
    );
    await waitFor(() =>
      expect(screen.getByTestId("url")).toHaveTextContent(
        "recommendationStatus=pending",
      ),
    );
    expect(apiClient.listDiagnostics).toHaveBeenCalledWith(
      expect.stringContaining("performance=developing"),
      expect.anything(),
    );
    await user.selectOptions(screen.getByLabelText("Desempenho"), "strong");
    await waitFor(() =>
      expect(screen.getByTestId("url")).toHaveTextContent("performance=strong"),
    );
  });

  it("exibe os estados loading, error e empty", async () => {
    let rejectList!: (error: Error) => void;
    vi.spyOn(apiClient, "listDiagnostics")
      .mockResolvedValue(empty)
      .mockImplementationOnce(
        () =>
          new Promise((_resolve, reject) => {
            rejectList = reject;
          }),
      );
    renderHistory();
    expect(screen.getByText("Carregando histórico")).toBeVisible();
    rejectList(new Error("API indisponível"));
    expect(
      await screen.findByRole("heading", { name: "Histórico indisponível" }),
    ).toBeVisible();
    expect(screen.getByText("API indisponível")).toBeVisible();
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Tentar novamente" }));
    await waitFor(() =>
      expect(screen.getByText("Você ainda não tem diagnósticos")).toBeVisible(),
    );
  });
});
