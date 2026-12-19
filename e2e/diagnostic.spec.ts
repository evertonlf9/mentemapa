import { test, expect, type Route } from "@playwright/test";
import { captureManualScreenshot } from "./helpers";

test("estudante completa o diagnóstico em etapas e abre seu mapa", async ({
  page,
}) => {
  await page.goto("/");
  await captureManualScreenshot(page, "01-inicio.png");
  await expect(page).toHaveTitle(/MenteMapa/i);
  await page.getByLabel("Seu nome").fill("Ana");
  await page.getByRole("button", { name: /Começar diagnóstico/i }).click();
  await expect(
    page.getByRole("heading", { name: /Vamos entender seu raciocínio/i }),
  ).toBeVisible();
  await expect(page.getByText("Questão 1 de 6")).toBeVisible();
  await captureManualScreenshot(page, "02-diagnostico.png");

  for (let index = 0; index < 6; index += 1) {
    const question = page.locator("fieldset.question-card");
    await question.getByRole("radio").first().check();
    await question
      .getByLabel("Como você chegou a essa resposta?")
      .selectOption({ index: 1 });
    if (index < 5) {
      await page.getByRole("button", { name: /Próxima/i }).click();
      await expect(page.getByText(`Questão ${index + 2} de 6`)).toBeVisible();
    }
    else await page.getByRole("button", { name: /Ver meu mapa/i }).click();
  }

  await expect(
    page.getByRole("heading", {
      name: /Um começo para seguir aprendendo, Ana/i,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Sua próxima atividade" }),
  ).toBeVisible();
  await expect(page.getByText(/baseada em seis questões/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Habilidades observadas" })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(3);
  await captureManualScreenshot(page, "03-mapa-aprendizagem.png");
  const resultUrl = page.url();
  await page.reload();
  await expect(page).toHaveURL(resultUrl);
  await expect(page.getByRole("heading", { name: /Um começo para seguir aprendendo, Ana/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Habilidades observadas" })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(3);
});

test("filtros do histórico são representados pela URL e sobrevivem à recarga", async ({
  page,
}) => {
  await page.goto("/diagnosticos");
  await page.getByLabel("Desempenho").selectOption("developing");
  await expect(page).toHaveURL(/performance=developing/);
  await page.getByLabel("Atividade recomendada").selectOption("pending");
  await expect(page).toHaveURL(/recommendationStatus=pending/);
  await page.reload();
  await expect(page.getByLabel("Desempenho")).toHaveValue("developing");
  await expect(page.getByLabel("Atividade recomendada")).toHaveValue("pending");
  await page.goBack();
  await expect(page.getByLabel("Atividade recomendada")).toHaveValue("all");
});

test("a resposta atrasada de uma busca anterior não substitui a mais nova", async ({
  page,
}) => {
  let finishOldResponse: (() => void) | undefined;
  let signalOldRequest: (() => void) | undefined;
  const oldRequestStarted = new Promise<void>((resolve) => {
    signalOldRequest = resolve;
  });
  const releaseOldRequest = new Promise<void>((resolve) => {
    finishOldResponse = resolve;
  });

  await page.route("**/api/diagnostics?*", async (route: Route) => {
    const query = new URL(route.request().url()).searchParams.get("q");
    if (query === "A") {
      signalOldRequest?.();
      await releaseOldRequest;
    } else if (query !== "B") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [],
          meta: {
            page: 1,
            limit: 5,
            total: 0,
            totalPages: 0,
            totalAvailable: 0,
          },
        }),
      });
      return;
    }
    const name = "Resultado " + query;
    const item = {
      id: "id-" + query,
      studentName: name,
      createdAt: "2026-01-01T00:00:00.000Z",
      overall: { correct: 4, total: 6, percentage: 67, level: "developing" },
      recommendations: [],
    };
    try {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [item],
          meta: {
            page: 1,
            limit: 5,
            total: 1,
            totalPages: 1,
            totalAvailable: 2,
          },
        }),
      });
    } catch {
      /* a resposta de A pode chegar depois do cancelamento */
    }
  });

  await page.goto("/diagnosticos");
  const search = page.getByLabel("Buscar diagnósticos");
  await search.fill("A");
  await oldRequestStarted;
  await search.fill("B");
  await expect(page).toHaveURL(/q=B/);
  await expect(page.getByText("Resultado B")).toBeVisible();
  finishOldResponse?.();
  await expect(page.getByText("Resultado B")).toBeVisible();
  await expect(page.getByText("Resultado A")).toHaveCount(0);
});
