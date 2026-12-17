import { z } from "zod";

export const FiltersSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  page: z.number().int().positive().optional(),
});

export type Filters = z.infer<typeof FiltersSchema>;
