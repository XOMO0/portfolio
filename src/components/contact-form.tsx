"use client";

import { ArrowUpRight, CheckCircle2, Clock, Loader2, Mail, AlertCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { sendContactMessage, type ContactState } from "@/app/contact-actions";

const initialState: ContactState = { status: "idle", message: "" };

export function ContactForm({ configured, email }: { configured: boolean; email: string }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
            <select id="contact-category" name="category" required defaultValue="Other">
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
            <label htmlFor="contact-message">Project details or message</label>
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
              If the form keeps failing, email{" "}
              <a href={`mailto:${email}`}>
                <Mail size={12} strokeWidth={1.5} aria-hidden="true" /> {email}
              </a>
              .
            </p>
          ) : null}

          <p className="contact-privacy">
            Your details are used only to respond to this enquiry. Messages are visible only to the portfolio
            administrator.
          </p>
        </form>
      ) : (
        <div className="form-setup-note">
          <p>The message form is waiting for its secure database connection. You can reach me directly at:</p>
          <a className="text-link" href={`mailto:${email}`}>
            <Mail size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{email}</span>
            <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </a>
          <p className="contact-privacy">Your message is used only to respond to your enquiry.</p>
        </div>
      )}
    </div>
  );
}
