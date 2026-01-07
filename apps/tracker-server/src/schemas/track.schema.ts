import { z } from "zod";

export const trackSchema = z.object({
  event: z.string().trim().min(1),
  tags: z.array(z.string().trim().min(1)),
  url: z.url(),
  title: z.string().trim().min(1),
  ts: z.number().int().nonnegative(),
});

export const tracksSchema = z.array(trackSchema);

export type Track = z.infer<typeof trackSchema>;
