import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import type { DiagnosticResultDto, QuestionDto } from "@mentemapa/shared";
import { DiagnosticPage } from "./DiagnosticPage";
import { ResultPage } from "../results/ResultPage";
import { apiClient, ApiError } from "../../infrastructure/http/apiClient";
import { studentNameKey } from "../home/studentName";

const questions: QuestionDto[] = Array.from({ length: 6 }, (_, index) => ({
  id: `q-${index + 1}`,
  prompt: `Questão ${index + 1}`,
  group: ["fraction-concepts", "fraction-operations", "problem-interpretation"][
    Math.floor(index / 2)
  ] as QuestionDto["group"],
  options: [
    { id: `o-${index}-a`, label: "Resposta A" },
    { id: `o-${index}-b`, label: "Resposta B" },
    { id: `o-${index}-c`, label: "Resposta C" },
  ],
  reasoningOptions: [{ id: "reasoning-visual", label: "Fiz um desenho." }],
}));
const result: DiagnosticResultDto = {
  id: "server-result-42",
  createdAt: "2026-01-01T00:00:00.000Z",
  studentName: "Lia",
  topic: "fractions",
  overall: { correct: 4, total: 6, percentage: 67, level: "developing" },
  skills: [
    {
      group: "fractions",
      title: "Frações",
      correct: 4,
      total: 6,
      percentage: 67,
      level: "developing",
    },
  ],
  strengths: ["Compreensão de partes"],
  difficulties: [],
  recommendations: [],
};

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}</output>;
}

function renderDiagnostic() {
  return render(
    <MemoryRouter initialEntries={["/diagnostico"]}>
      <LocationProbe />
      <Routes>
        <Route path="/diagnostico" element={<DiagnosticPage />} />
        <Route path="/resultado/:diagnosticId" element={<ResultPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function answerCurrentQuestion(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: "Resposta A" }));
  await user.selectOptions(
    screen.getByLabelText("Como você chegou a essa resposta?"),
    "reasoning-visual",
  );
}

describe("DiagnosticPage", () => {
  beforeEach(() => {
    sessionStorage.setItem(studentNameKey, "Lia");
    localStorage.clear();
    vi.spyOn(apiClient, "getDiagnosticDraft").mockResolvedValue({
      sessionId: "session",
      answers: [],
    });
    vi.spyOn(apiClient, "getQuestions").mockResolvedValue({
      topic: "fractions",
      questions,
    });
    vi.spyOn(apiClient, "saveDiagnosticAnswer").mockResolvedValue({
      sessionId: "session",
      answers: [],
    });
    vi.spyOn(apiClient, "createDiagnostic").mockResolvedValue(result);
    vi.spyOn(apiClient, "getDiagnostic").mockResolvedValue(result);
  });
  afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
  });

  it("bloqueia avanço sem resposta e sem raciocínio", async () => {
    const user = userEvent.setup();
    renderDiagnostic();
    await screen.findByRole("heading", {
      name: "Vamos entender seu raciocínio",
    });
    await user.click(screen.getByRole("button", { name: /Próxima/i }));
    expect(await screen.findByText("Selecione uma resposta.")).toBeVisible();
    expect(screen.getByText("Questão 1")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "Resposta A" }));
    await user.click(screen.getByRole("button", { name: /Próxima/i }));
    expect(
      await screen.findByText("Selecione como você pensou."),
    ).toBeVisible();
    expect(screen.getByText("Questão 1")).toBeVisible();
  });

  it("allows Tab and Shift+Tab through every radio choice before leaving the group", async () => {
    const user = userEvent.setup();
    renderDiagnostic();
    await screen.findByRole("heading", {
      name: "Vamos entender seu raciocínio",
    });
    const radios = screen.getAllByRole("radio");
    const reasoning = screen.getByRole("combobox", {
      name: "Como você chegou a essa resposta?",
    });

    radios[0]!.focus();
    await user.keyboard("{Tab}");
    expect(radios[1]).toHaveFocus();
    await user.keyboard("{Tab}");
    expect(radios[2]).toHaveFocus();
    await user.keyboard("{Tab}");
    expect(reasoning).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(radios[2]).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(radios[1]).toHaveFocus();
  });

  it("preserva respostas ao voltar e navega pelo ID do resultado retornado pelo servidor", async () => {
    const user = userEvent.setup();
    renderDiagnostic();
    await screen.findByRole("heading", {
      name: "Vamos entender seu raciocínio",
    });
    await answerCurrentQuestion(user);
    await user.click(screen.getByRole("button", { name: /Próxima/i }));
    await screen.findByText("Questão 2");
    await user.click(screen.getByRole("button", { name: /Anterior/i }));
    expect(screen.getByRole("radio", { name: "Resposta A" })).toBeChecked();
    expect(
      screen.getByLabelText("Como você chegou a essa resposta?"),
    ).toHaveValue("reasoning-visual");

    await user.click(screen.getByRole("button", { name: /Próxima/i }));
    for (let index = 1; index < 6; index += 1) {
      await answerCurrentQuestion(user);
      if (index < 5)
        await user.click(screen.getByRole("button", { name: /Próxima/i }));
      else
        await user.click(screen.getByRole("button", { name: /Ver meu mapa/i }));
    }
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent(
        "/resultado/server-result-42",
      ),
    );
    expect(apiClient.createDiagnostic).toHaveBeenCalledWith(
      expect.objectContaining({ studentName: "Lia" }),
    );
    expect(
      await screen.findByRole("heading", {
        name: /Um começo para seguir aprendendo, Lia/i,
      }),
    ).toBeVisible();
    expect(screen.getByText("Frações")).toBeVisible();
  });

  it("mostra a mensagem de validação do backend no formulário", async () => {
    const user = userEvent.setup();
    vi.mocked(apiClient.createDiagnostic).mockRejectedValue(
      new ApiError("Dados recusados pelo servidor.", 400),
    );
    renderDiagnostic();
    await screen.findByRole("heading", {
      name: "Vamos entender seu raciocínio",
    });
    for (let index = 0; index < 6; index += 1) {
      await answerCurrentQuestion(user);
      if (index < 5)
        await user.click(screen.getByRole("button", { name: /Próxima/i }));
    }
    await user.click(screen.getByRole("button", { name: /Ver meu mapa/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Dados recusados pelo servidor.",
    );
    expect(screen.getByText("Questão 6")).toBeVisible();
  });

  it("moves focus into the exit dialog and restores it to the opener when dismissed", async () => {
    const user = userEvent.setup();
    renderDiagnostic();
    await screen.findByRole("heading", {
      name: "Vamos entender seu raciocínio",
    });
    await user.click(screen.getByRole("radio", { name: "Resposta A" }));
    const exitLink = screen.getByRole("link", { name: /Sair do diagnóstico/i });
    await user.click(exitLink);
    const dialog = await screen.findByRole("dialog", {
      name: "Sair do diagnóstico?",
    });
    const stayButton = screen.getByRole("button", {
      name: "Continuar respondendo",
    });
    expect(stayButton).toHaveFocus();
    expect(dialog).toContainElement(stayButton);
    await user.click(stayButton);
    expect(exitLink).toHaveFocus();
  });
});
