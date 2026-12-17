import { z } from "zod";

export const DiagnosticSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
});

export type Diagnostic = z.infer<typeof DiagnosticSchema>;
