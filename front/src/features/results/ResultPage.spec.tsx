import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { DiagnosticResultDto } from "@mentemapa/shared";
import { ResultPage } from "./ResultPage";
import { apiClient } from "../../infrastructure/http/apiClient";

const diagnostic: DiagnosticResultDto = {
  id: "result-1",
  createdAt: "2026-01-01T00:00:00.000Z",
  studentName: "Nina",
  topic: "fractions",
  overall: { correct: 3, total: 6, percentage: 50, level: "developing" },
  skills: [
    {
      group: "fraction-concepts",
      title: "Compreensão de frações",
      correct: 1,
      total: 2,
      percentage: 50,
      level: "developing",
    },
  ],
  strengths: ["Reconhece partes iguais"],
  difficulties: [],
  recommendations: [
    {
      id: "rec-1",
      title: "Praticar frações",
      rationale: "Consolidar o conceito",
      steps: ["Desenhe partes iguais"],
      estimatedMinutes: 10,
      status: "pending",
    },
  ],
};

function renderResult() {
  return render(
    <MemoryRouter initialEntries={["/resultado/result-1"]}>
      <Routes>
        <Route path="/resultado/:diagnosticId" element={<ResultPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ResultPage", () => {
  beforeEach(() =>
    vi.spyOn(apiClient, "getDiagnostic").mockResolvedValue(diagnostic),
  );
  afterEach(cleanup);

  it("renderiza resultado e habilidades recebidos pela API", async () => {
    renderResult();
    expect(await screen.findByRole("heading", { name: /Nina/i })).toBeVisible();
    expect(screen.getByText("3 acertos de 6")).toBeVisible();
    expect(screen.getByText("Compreensão de frações")).toBeVisible();
    expect(screen.getByText("Reconhece partes iguais")).toBeVisible();
  });

  it("aplica atualização otimista e reverte para pendente com aviso após falha", async () => {
    const user = userEvent.setup();
    let rejectUpdate!: (error: Error) => void;
    vi.spyOn(apiClient, "updateRecommendation").mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectUpdate = reject;
        }),
    );
    renderResult();
    const button = await screen.findByRole("button", {
      name: "Marcar como concluída",
    });
    await user.click(button);
    expect(
      await screen.findByRole("button", { name: "Concluída — salvando…" }),
    ).toBeDisabled();
    expect(apiClient.updateRecommendation).toHaveBeenCalledWith(
      "result-1",
      "rec-1",
      "completed",
      false,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Salvando o progresso",
    );
    rejectUpdate(new Error("Falha simulada"));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Marcar como concluída" }),
      ).toBeVisible(),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Falha simulada");
    expect(screen.getByRole("status")).toHaveTextContent(
      "estado anterior foi restaurado",
    );
  });
});
