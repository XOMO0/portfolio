"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactState } from "@/app/contact-actions";

const initialState: ContactState = { status: "idle", message: "" };

export function ContactForm({ configured, email }: { configured: boolean; email: string }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  return (
    <div className="contact-form-wrap">
      {configured ? (
        <form action={formAction} className="contact-form">
          <div className="form-row"><label>Name<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label><label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label></div>
          <label>Subject<input name="subject" required minLength={3} maxLength={160} /></label>
          <label>Enquiry category<select name="category" required defaultValue="Other"><option>Job Opportunity</option><option>Freelance</option><option>Collaboration</option><option>Project Discussion</option><option>Other</option></select></label>
          <label>Message<textarea name="message" required minLength={10} maxLength={5000} rows={5} /></label>
          <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}<span aria-hidden="true">↗</span></button>
          <p className={`form-feedback ${state.status}`} aria-live="polite">{state.message}</p>
          {state.status === "error" ? <p className="form-fallback">If the form keeps failing, email <a href={`mailto:${email}`}>{email}</a>.</p> : null}
          <p className="contact-privacy">Your details are used only to respond to this enquiry. Messages are visible only to the portfolio administrator.</p>
        </form>
      ) : (
        <div className="form-setup-note"><p>The message form is waiting for its secure database connection. You can reach me directly at:</p><a className="text-link" href={`mailto:${email}`}>{email} ↗</a><p className="contact-privacy">Your message is used only to respond to your enquiry.</p></div>
      )}
    </div>
  );
}
