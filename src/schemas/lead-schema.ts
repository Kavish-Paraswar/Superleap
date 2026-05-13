// ============================================================
// Zod Schemas for Lead Validation
// ============================================================

import { z } from "zod";
import { LeadSource, LeadStatus } from "@/types/lead";

export const leadFormSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  phone: z
    .string()
    .max(20, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  source: z.nativeEnum(LeadSource, {
    message: "Please select a lead source",
  }),
});

export const leadEditSchema = leadFormSchema.extend({
  status: z.nativeEnum(LeadStatus).optional(),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;
export type LeadEditValues = z.infer<typeof leadEditSchema>;
