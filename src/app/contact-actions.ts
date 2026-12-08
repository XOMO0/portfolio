"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/contact-validation";

export type ContactState = { status: "idle" | "success" | "error"; message: string };

export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    category: formData.get("category"),
    message: formData.get("message"),
    website: formData.get("website"),
  });
  if (!parsed.success) return { status: "error", message: "Check each field and try again." };
  const supabase = await createServerSupabase();
  if (!supabase) return { status: "error", message: "The contact form is not connected yet. Please use the email link instead." };
  const { error } = await supabase.rpc("submit_contact_message", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_subject: parsed.data.subject,
    p_message: parsed.data.message,
    p_category: parsed.data.category,
    p_website: parsed.data.website ?? "",
  });
  if (error) return { status: "error", message: error.message.includes("wait") ? error.message : "Your message could not be sent right now. Please try again shortly." };
  return { status: "success", message: "Thanks — your message is on its way." };
}
