"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createServerSupabase } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/contact-validation";

export type ContactState = { status: "idle" | "success" | "error"; message: string };

async function getClientRateLimitHash(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headerList.get("x-real-ip")?.trim();
  const cfIp = headerList.get("cf-connecting-ip")?.trim();
  const ua = headerList.get("user-agent") ?? "";
  const lang = headerList.get("accept-language") ?? "";
  const rawIdentity = forwarded || realIp || cfIp || `fp:${ua}|${lang}`;
  const salt = process.env.CONTACT_RATE_LIMIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "portfolio-contact-v1";
  return createHash("sha256").update(`${salt}:${rawIdentity}`).digest("hex");
}

export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    category: formData.get("category"),
    message: formData.get("message"),
    website: formData.get("website"),
  };

  if (
    typeof raw.name !== "string" ||
    typeof raw.email !== "string" ||
    typeof raw.subject !== "string" ||
    typeof raw.category !== "string" ||
    typeof raw.message !== "string" ||
    (raw.website !== null && typeof raw.website !== "string")
  ) {
    return { status: "error", message: "Check each field and try again." };
  }

  // Hard server-side cap before parsing
  if (raw.name.length > 200 || raw.email.length > 320 || raw.subject.length > 300 || raw.message.length > 10000) {
    return { status: "error", message: "One or more fields exceed the maximum allowed length." };
  }

  const parsed = contactSchema.safeParse({
    ...raw,
    website: raw.website ?? "",
  });
  if (!parsed.success) return { status: "error", message: "Check each field and try again." };

  const supabase = await createServerSupabase();
  if (!supabase) return { status: "error", message: "The contact form is not connected yet. Please use the email link instead." };

  const ipHash = await getClientRateLimitHash();
  const { error } = await supabase.rpc("submit_contact_message", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_subject: parsed.data.subject,
    p_message: parsed.data.message,
    p_category: parsed.data.category,
    p_website: parsed.data.website ?? "",
    p_ip_hash: ipHash,
  });

  if (error) {
    return {
      status: "error",
      message: error.message.includes("wait") ? error.message : "Your message could not be sent right now. Please try again shortly.",
    };
  }
  return { status: "success", message: "Thanks — your message is on its way. I typically reply within 1–2 business days." };
}
