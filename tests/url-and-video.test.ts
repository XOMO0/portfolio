import test from "node:test";
import assert from "node:assert/strict";
import { getVideoEmbedUrl } from "../src/lib/video";
import { isExternalHttpUrl, sanitizeMarkdownUrl } from "../src/lib/url-safety";

test("parses allowed YouTube and Vimeo URLs into safe embed URLs", () => {
  assert.equal(getVideoEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(getVideoEmbedUrl("https://youtu.be/dQw4w9WgXcQ"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(getVideoEmbedUrl("https://m.youtube.com/shorts/dQw4w9WgXcQ"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(getVideoEmbedUrl("https://www.youtube.com/live/dQw4w9WgXcQ"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(getVideoEmbedUrl("https://vimeo.com/123456789"), "https://player.vimeo.com/video/123456789");
  assert.equal(getVideoEmbedUrl("https://player.vimeo.com/video/987654321"), "https://player.vimeo.com/video/987654321");
});

test("rejects non-HTTPS, credentialed, malformed, and non-allowlisted video URLs", () => {
  assert.equal(getVideoEmbedUrl("http://www.youtube.com/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(getVideoEmbedUrl("https://user:pass@youtube.com/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(getVideoEmbedUrl("https://youtube.com/watch?v=short"), null);
  assert.equal(getVideoEmbedUrl("https://evil.example.com/embed/dQw4w9WgXcQ"), null);
  assert.equal(getVideoEmbedUrl("https://vimeo.com/not-numeric/123"), null);
  assert.equal(getVideoEmbedUrl("javascript:alert(1)"), null);
});

test("sanitizes Markdown URLs and blocks unsafe schemes", () => {
  assert.equal(sanitizeMarkdownUrl("https://github.com/monish"), "https://github.com/monish");
  assert.equal(sanitizeMarkdownUrl("mailto:monish@example.com"), "mailto:monish@example.com");
  assert.equal(sanitizeMarkdownUrl("/projects/dash-pos"), "/projects/dash-pos");
  assert.equal(sanitizeMarkdownUrl("#architecture"), "#architecture");

  assert.equal(sanitizeMarkdownUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeMarkdownUrl("  JaVaScRiPt:alert(document.cookie)  "), "");
  assert.equal(sanitizeMarkdownUrl("data:text/html,<script>alert(1)</script>"), "");
  assert.equal(sanitizeMarkdownUrl("vbscript:msgbox(1)"), "");
  assert.equal(sanitizeMarkdownUrl("//evil.example.com/phish"), "");
  assert.equal(sanitizeMarkdownUrl("https://user:secret@example.com"), "");

  assert.equal(isExternalHttpUrl("https://example.com"), true);
  assert.equal(isExternalHttpUrl("/projects"), false);
});

