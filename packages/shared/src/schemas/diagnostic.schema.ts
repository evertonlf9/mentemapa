import { z } from "zod";

export const diagnosticAnswerSchema = z.object({
  questionId: z.string().min(1, "Selecione uma questão."),
  optionId: z.string().min(1, "Selecione uma resposta."),
  reasoningId: z.string().min(1, "Selecione como você pensou."),
});

export const studentNameSchema = z
  .string()
  .trim()
  .min(1, "Informe seu nome para continuar.")
  .max(60, "O nome deve ter até 60 caracteres.");

export const diagnosticSubmissionSchema = z.object({
  topic: z.literal("fractions", { error: "Selecione um diagnóstico válido." }),
  studentName: studentNameSchema,
  answers: z
    .array(diagnosticAnswerSchema)
    .length(6, "Responda às seis questões antes de continuar.")
    .refine(
      (answers) =>
        new Set(answers.map((answer) => answer.questionId)).size ===
        answers.length,
      "Cada questão deve aparecer uma única vez.",
    ),
});

export const diagnosticsListQuerySchema = z.object({
  q: z
    .string()
    .max(100, "A busca deve ter até 100 caracteres.")
    .optional()
    .default(""),
  performance: z
    .enum(["all", "needs-attention", "developing", "strong"])
    .optional()
    .default("all"),
  recommendationStatus: z
    .enum(["all", "pending", "completed"])
    .optional()
    .default("all"),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(20).optional().default(5),
});

export const updateRecommendationProgressSchema = z.object({
  status: z.enum(["pending", "completed"], {
    error: "O status deve ser pendente ou concluído.",
  }),
});

export const diagnosticDraftAnswerSchema = z.object({
  sessionId: z.string().uuid(),
  studentName: studentNameSchema,
  topic: z.literal("fractions"),
  answer: diagnosticAnswerSchema,
  questionIds: z.array(z.string().min(1)).length(6),
});

export type DiagnosticSubmission = z.infer<typeof diagnosticSubmissionSchema>;
export type DiagnosticsListQuery = z.infer<typeof diagnosticsListQuerySchema>;
export type RecommendationProgressUpdate = z.infer<
  typeof updateRecommendationProgressSchema
>;
export type DiagnosticDraftAnswer = z.infer<typeof diagnosticDraftAnswerSchema>;
export type QuestionDto = {
  id: string;
  prompt: string;
  group: "fraction-concepts" | "fraction-operations" | "problem-interpretation";
  options: { id: string; label: string }[];
  reasoningOptions: { id: string; label: string }[];
};
export type RecommendationDto = {
  id: string;
  title: string;
  rationale: string;
  steps: string[];
  estimatedMinutes: number;
  status: "pending" | "completed";
  updatedAt?: string;
};
export type DiagnosticResultDto = {
  id: string;
  createdAt: string;
  studentName: string;
  topic: "fractions";
  overall: {
    correct: number;
    total: number;
    percentage: number;
    level: "needs-attention" | "developing" | "strong";
  };
  skills: {
    group: string;
    title: string;
    correct: number;
    total: number;
    percentage: number;
    level: "needs-attention" | "developing" | "strong";
  }[];
  strengths: string[];
  difficulties: { title: string; evidence: string }[];
  recommendations: RecommendationDto[];
};
export type DiagnosticListItemDto = Pick<
  DiagnosticResultDto,
  "id" | "createdAt" | "studentName" | "overall" | "recommendations"
>;
export type PaginatedDiagnosticsDto = {
  items: DiagnosticListItemDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    totalAvailable: number;
  };
};
