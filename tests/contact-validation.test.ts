import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema } from "../src/lib/contact-validation";

const message = { name: "Taylor Example", email: "taylor@example.com", subject: "Project discussion", category: "Project Discussion", message: "I would like to talk about a project idea." };

test("accepts a valid contact enquiry and trims visitor input", () => {
  const result = contactSchema.safeParse({ ...message, name: " Taylor Example " });
  assert.ok(result.success);
  if (result.success) assert.equal(result.data.name, "Taylor Example");
});

test("rejects malformed emails, unknown categories, and short messages", () => {
  assert.equal(contactSchema.safeParse({ ...message, email: "not-an-email" }).success, false);
  assert.equal(contactSchema.safeParse({ ...message, category: "A category from an untrusted client" }).success, false);
  assert.equal(contactSchema.safeParse({ ...message, message: "short" }).success, false);
});

test("rejects missing required fields and overlong values", () => {
  assert.equal(contactSchema.safeParse({ ...message, subject: "" }).success, false);
  assert.equal(contactSchema.safeParse({ ...message, message: "x".repeat(5001) }).success, false);
});
