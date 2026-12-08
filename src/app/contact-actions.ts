"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { contactSchema, isContactEmailConfigured } from "@/lib/contact-validation";
import { checkInMemoryRateLimit, isValidSubmissionTiming } from "@/lib/rate-limit";

export type ContactState = { status: "idle" | "success" | "error"; message: string };

async function getClientRateLimitHash(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headerList.get("x-real-ip")?.trim();
  const cfIp = headerList.get("cf-connecting-ip")?.trim();
  const ua = headerList.get("user-agent") ?? "";
  const lang = headerList.get("accept-language") ?? "";
  const rawIdentity = forwarded || realIp || cfIp || `fp:${ua}|${lang}`;
  return createHash("sha256").update(`portfolio-contact-rl:${rawIdentity}`).digest("hex");
}

export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    category: formData.get("category"),
    message: formData.get("message"),
    website: formData.get("website"),
    startedAt: formData.get("startedAt"),
  };

  if (
    typeof raw.name !== "string" ||
    typeof raw.email !== "string" ||
    typeof raw.subject !== "string" ||
    typeof raw.category !== "string" ||
    typeof raw.message !== "string" ||
    (raw.website !== null && typeof raw.website !== "string") ||
    (raw.startedAt !== null && typeof raw.startedAt !== "string")
  ) {
    return { status: "error", message: "Check each field and try again." };
  }

  // Honeypot trap: silently succeed to avoid tipping off automated bots.
  if (raw.website && raw.website.trim().length > 0) {
    return { status: "success", message: "Thanks — your message is on its way." };
  }

  if (raw.name.length > 200 || raw.email.length > 320 || raw.subject.length > 300 || raw.message.length > 10000) {
    return { status: "error", message: "One or more fields exceed the maximum allowed length." };
  }

  const parsed = contactSchema.safeParse({
    ...raw,
    website: raw.website ?? "",
    startedAt: raw.startedAt ?? "",
  });
  if (!parsed.success) {
    return { status: "error", message: "Check each field and try again." };
  }

  if (!isValidSubmissionTiming(parsed.data.startedAt)) {
    return { status: "error", message: "Please wait a moment and submit the form again." };
  }

  if (!isContactEmailConfigured()) {
    return {
      status: "error",
      message: "Direct email delivery is not configured yet. Please use the email link below.",
    };
  }

  const ipHash = await getClientRateLimitHash();
  const limit = checkInMemoryRateLimit(ipHash);
  if (!limit.allowed) {
    return { status: "error", message: limit.message };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: parsed.data.email,
        subject: `[Portfolio · ${parsed.data.category}] ${parsed.data.subject}`,
        text: [
          `From: ${parsed.data.name} <${parsed.data.email}>`,
          `Category: ${parsed.data.category}`,
          `Subject: ${parsed.data.subject}`,
          "",
          parsed.data.message,
        ].join("\n"),
      }),
    });

    if (!response.ok) {
      return { status: "error", message: "Your message could not be delivered right now. Please email directly instead." };
    }
  } catch {
    return { status: "error", message: "Network error while sending. Please email directly instead." };
  }

  return {
    status: "success",
    message: "Thanks — your message has been sent. I typically reply within 1–2 business days.",
  };
}
