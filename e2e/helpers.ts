import type { APIRequestContext } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Page } from "@playwright/test";

export async function captureManualScreenshot(page: Page, filename: string) {
  if (process.env.CAPTURE_MANUAL !== "true") return;
  const directory = resolve(process.cwd(), "docs", "screenshots");
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, filename), fullPage: true });
}

export async function createSeedDiagnostic(
  request: APIRequestContext,
  studentName: string,
) {
  const questionResponse = await request.get(
    "http://localhost:3000/api/questions?topic=fractions",
  );
  if (!questionResponse.ok())
    throw new Error(`GET questions failed: ${questionResponse.status()}`);
  const { questions } = (await questionResponse.json()) as {
    questions: { id: string; options: { id: string }[] }[];
  };
  const answers = questions.map((question) => ({
    questionId: question.id,
    optionId: question.options[0]!.id,
    reasoningId: "reasoning-visual",
  }));
  const response = await request.post("http://localhost:3000/api/diagnostics", {
    data: { topic: "fractions", studentName, answers },
  });
  if (!response.ok())
    throw new Error(
      `POST diagnostics failed: ${response.status()} ${await response.text()}`,
    );
  return (await response.json()) as {
    id: string;
    overall: { level: "needs-attention" | "developing" | "strong" };
    recommendations: { id: string; status: "pending" | "completed" }[];
  };
}
