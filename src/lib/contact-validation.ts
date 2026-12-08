import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(160),
  category: z.enum(["Job Opportunity", "Freelance", "Collaboration", "Project Discussion", "Other"]),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(200).optional(),
  startedAt: z.string().max(32).optional(),
});

export function isContactEmailConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.CONTACT_TO_EMAIL &&
      process.env.CONTACT_FROM_EMAIL,
  );
}
