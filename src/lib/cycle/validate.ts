import { z } from "zod";
import { twelveMonthsAgoISO, utcTodayISO } from "@/lib/cycle/dates";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format");

export const cycleCreateSchema = z
  .object({
    start_date: isoDate,
  })
  .superRefine((data, ctx) => {
    const today = utcTodayISO();
    const min = twelveMonthsAgoISO(today);
    if (data.start_date < min) {
      ctx.addIssue({ code: "custom", message: "Date is outside the 12-month window", path: ["start_date"] });
    }
    if (data.start_date > today) {
      ctx.addIssue({ code: "custom", message: "Future dates are not allowed", path: ["start_date"] });
    }
  });
