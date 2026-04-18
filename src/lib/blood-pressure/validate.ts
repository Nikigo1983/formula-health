import { z } from "zod";

export const bloodPressureUpsertSchema = z.object({
  reading_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time_slot: z.enum(["morning", "evening"]),
  systolic: z.coerce.number().int().min(50).max(300),
  diastolic: z.coerce.number().int().min(30).max(200),
  pulse: z.union([z.number().int().min(30).max(220), z.null()]).optional(),
});

export type BloodPressureUpsertInput = z.infer<typeof bloodPressureUpsertSchema>;

export const bloodPressureUpdateSchema = bloodPressureUpsertSchema.extend({
  id: z.string().uuid(),
});
