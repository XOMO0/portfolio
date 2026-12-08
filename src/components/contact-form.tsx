"use client";

import { AlertCircle, ArrowUpRight, CheckCircle2, Clock, Loader2, Mail } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { sendContactMessage, type ContactState } from "@/app/contact-actions";

const initialState: ContactState = { status: "idle", message: "" };

export function ContactForm({ configured, email }: { configured: boolean; email: string }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setStartedAt(String(Date.now()));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function validateField(name: string, value: string) {
    const trimmed = value.trim();
    let msg = "";
    if (name === "name" && (trimmed.length < 2 || trimmed.length > 100)) {
      msg = "Enter your name (2–100 characters).";
    } else if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      msg = "Enter a valid email address.";
    } else if (name === "subject" && (trimmed.length < 3 || trimmed.length > 160)) {
      msg = "Enter a subject (3–160 characters).";
    } else if (name === "message" && (trimmed.length < 10 || trimmed.length > 5000)) {
      msg = "Write a brief message (at least 10 characters).";
    }
    setErrors((prev) => ({ ...prev, [name]: msg }));
  }

  return (
    <div className="contact-form-wrap">
      {configured ? (
        <form action={formAction} className="contact-form" noValidate>
          <input type="hidden" name="startedAt" value={startedAt} />

          <div className="form-row">
            <div className="floating-field">
              <input
                id="contact-name"
                name="name"
                placeholder=" "
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "err-name" : undefined}
                onBlur={(e) => validateField("name", e.target.value)}
              />
              <label htmlFor="contact-name">Your name</label>
              {errors.name ? <span id="err-name" className="field-error">{errors.name}</span> : null}
            </div>

            <div className="floating-field">
              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder=" "
                required
                maxLength={254}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "err-email" : undefined}
                onBlur={(e) => validateField("email", e.target.value)}
              />
              <label htmlFor="contact-email">Email address</label>
              {errors.email ? <span id="err-email" className="field-error">{errors.email}</span> : null}
            </div>
          </div>

          <div className="floating-field">
            <input
              id="contact-subject"
              name="subject"
              placeholder=" "
              required
              minLength={3}
              maxLength={160}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "err-subject" : undefined}
              onBlur={(e) => validateField("subject", e.target.value)}
            />
            <label htmlFor="contact-subject">Subject</label>
            {errors.subject ? <span id="err-subject" className="field-error">{errors.subject}</span> : null}
          </div>

          <div className="floating-field floating-field-select">
            <select id="contact-category" name="category" required defaultValue="Job Opportunity">
              <option>Job Opportunity</option>
              <option>Freelance</option>
              <option>Collaboration</option>
              <option>Project Discussion</option>
              <option>Other</option>
            </select>
            <label htmlFor="contact-category">Enquiry category</label>
          </div>

          <div className="floating-field">
            <textarea
              id="contact-message"
              name="message"
              placeholder=" "
              required
              minLength={10}
              maxLength={5000}
              rows={5}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "err-message" : undefined}
              onBlur={(e) => validateField("message", e.target.value)}
            />
            <label htmlFor="contact-message">Message</label>
            {errors.message ? <span id="err-message" className="field-error">{errors.message}</span> : null}
          </div>

          <label className="honeypot" aria-hidden="true">
            Leave this field empty
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>

          <div className="contact-submit-row">
            <button className="ui-btn ui-btn-primary ui-btn-md btn-arrow-slide" type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 size={15} strokeWidth={1.5} className="spin" aria-hidden="true" />
                  <span>Sending…</span>
                </>
              ) : (
                <>
                  <span>Send message</span>
                  <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </>
              )}
            </button>
            <span className="reply-time-note">
              <Clock size={13} strokeWidth={1.5} aria-hidden="true" />
              Typical reply: 1–2 business days
            </span>
          </div>

          {state.status !== "idle" ? (
            <div className={`form-status-banner ${state.status}`} role="status" aria-live="polite">
              {state.status === "success" ? (
                <CheckCircle2 size={16} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <AlertCircle size={16} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>{state.message}</span>
            </div>
          ) : null}

          {state.status === "error" ? (
            <p className="form-fallback">
              Prefer email? Reach me directly at{" "}
              <a href={`mailto:${email}`}>
                <Mail size={12} strokeWidth={1.5} aria-hidden="true" /> {email}
              </a>
              .
            </p>
          ) : null}
        </form>
      ) : (
        <div className="form-setup-note">
          <p>
            Send an email directly and I&apos;ll typically reply within 1–2 business days:
          </p>
          <a className="ui-btn ui-btn-primary ui-btn-md btn-arrow-slide" href={`mailto:${email}`}>
            <Mail size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>{email}</span>
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </a>
          <p className="contact-privacy">
            Direct email is active immediately; automated form delivery enables automatically once Resend environment
            keys are configured.
          </p>
        </div>
      )}
    </div>
  );
}
