import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema } from "../src/lib/contact-validation";
import {
  checkInMemoryRateLimit,
  isValidSubmissionTiming,
  resetRateLimitsForTests,
} from "../src/lib/rate-limit";

const message = {
  name: "Taylor Example",
  email: "taylor@example.com",
  subject: "Project discussion",
  category: "Project Discussion",
  message: "I would like to talk about a project idea.",
};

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

test("isValidSubmissionTiming blocks instant bots (<2s) and invalid timestamps", () => {
  const now = 1_700_000_000_000;
  assert.equal(isValidSubmissionTiming(undefined, now), false);
  assert.equal(isValidSubmissionTiming("not-a-number", now), false);
  assert.equal(isValidSubmissionTiming(String(now - 500), now), false);
  assert.equal(isValidSubmissionTiming(String(now - 2500), now), true);
});

test("checkInMemoryRateLimit enforces cooldown and hourly cap per hashed IP", () => {
  resetRateLimitsForTests();
  const base = 1_700_000_000_000;

  // First submission allowed
  assert.deepEqual(checkInMemoryRateLimit("ip-hash-1", base), { allowed: true });

  // Immediate repeat blocked by 30s cooldown
  const cooldown = checkInMemoryRateLimit("ip-hash-1", base + 5_000);
  assert.equal(cooldown.allowed, false);

  // Subsequent 4 submissions spaced >30s apart allowed (total 5)
  for (let i = 1; i <= 4; i++) {
    assert.deepEqual(checkInMemoryRateLimit("ip-hash-1", base + i * 35_000), { allowed: true });
  }

  // 6th submission within the hour is blocked
  const hourly = checkInMemoryRateLimit("ip-hash-1", base + 5 * 35_000);
  assert.equal(hourly.allowed, false);

  // Different IP hash is unaffected
  assert.deepEqual(checkInMemoryRateLimit("ip-hash-2", base + 5 * 35_000), { allowed: true });

  resetRateLimitsForTests();
});
