import { z } from "zod";

export const RecommendationSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
});

export type Recommendation = z.infer<typeof RecommendationSchema>;
