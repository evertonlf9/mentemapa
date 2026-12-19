import type {
  DiagnosticResultDto,
  DiagnosticSubmission,
  DiagnosticDraftAnswer,
  PaginatedDiagnosticsDto,
  QuestionDto,
  RecommendationDto,
} from "@mentemapa/shared";

type DiagnosticDraftResponse = {
  sessionId: string;
  studentName?: string;
  questionIds?: string[];
  answers: DiagnosticDraftAnswer["answer"][];
  questions?: QuestionDto[];
};

const baseUrl = import.meta.env.VITE_API_URL ?? "";

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(baseUrl + "/api" + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  const data: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Não foi possível concluir a solicitação.";
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const apiClient = {
  getQuestions: (signal?: AbortSignal) =>
    request<{ topic: "fractions"; questions: QuestionDto[] }>(
      "/questions?topic=fractions",
      { signal },
    ),

  createDiagnostic: (submission: DiagnosticSubmission) =>
    request<DiagnosticResultDto>("/diagnostics", {
      method: "POST",
      body: JSON.stringify(submission),
    }),

  saveDiagnosticAnswer: (draft: DiagnosticDraftAnswer, fail = false) =>
    request<{ sessionId: string; answers: DiagnosticDraftAnswer["answer"][] }>(
      "/diagnostics/drafts/answers",
      {
        method: "POST",
        headers: fail ? { "X-Demo-Failure": "true" } : {},
        body: JSON.stringify(draft),
      },
    ),

  getDiagnosticDraft: (sessionId: string, signal?: AbortSignal) =>
    request<DiagnosticDraftResponse>("/diagnostics/drafts/" + sessionId, {
      signal,
    }),

  getDiagnostic: (id: string, signal?: AbortSignal) =>
    request<DiagnosticResultDto>("/diagnostics/" + id, { signal }),

  listDiagnostics: (query: string, signal?: AbortSignal) =>
    request<PaginatedDiagnosticsDto>("/diagnostics?" + query, { signal }),

  updateRecommendation: (
    diagnosticId: string,
    recommendationId: string,
    status: "pending" | "completed",
    fail = false,
  ) =>
    request<RecommendationDto>(
      "/diagnostics/" +
        diagnosticId +
        "/recommendations/" +
        recommendationId +
        "/progress",
      {
        method: "PATCH",
        headers: fail ? { "X-Demo-Failure": "true" } : {},
        body: JSON.stringify({ status }),
      },
    ),
};
