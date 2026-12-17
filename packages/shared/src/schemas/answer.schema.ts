import { z } from "zod";

export const AnswerSchema = z.object({
  questionId: z.string(),
  value: z.string(),
});

export type Answer = z.infer<typeof AnswerSchema>;
