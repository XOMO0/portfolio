import test from "node:test";
import assert from "node:assert/strict";
import { validateAndSanitizeImageUpload, validatePdfUpload } from "../src/lib/upload-validation";

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  // Dummy CRC for structural test
  view.setUint32(8 + data.length, 0x12345678, false);
  return out;
}

function makeWebpChunk(fourcc: string, data: Uint8Array): Uint8Array {
  const paddedLen = data.length + (data.length % 2);
  const out = new Uint8Array(8 + paddedLen);
  for (let i = 0; i < 4; i++) out[i] = fourcc.charCodeAt(i);
  new DataView(out.buffer).setUint32(4, data.length, true);
  out.set(data, 8);
  return out;
}

test("strips EXIF/GPS APP1 and COM metadata from JPEG uploads", () => {
  const exifPayload = new TextEncoder().encode("Exif\0\0GPS_COORDS_SECRET");
  const app1 = concatBytes(new Uint8Array([0xff, 0xe1, ((exifPayload.length + 2) >> 8) & 0xff, (exifPayload.length + 2) & 0xff]), exifPayload);
  const comPayload = new TextEncoder().encode("CommentSecret");
  const com = concatBytes(new Uint8Array([0xff, 0xfe, ((comPayload.length + 2) >> 8) & 0xff, (comPayload.length + 2) & 0xff]), comPayload);
  const sof0 = new Uint8Array([0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11, 0x00]);
  const sos = new Uint8Array([0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0x7f, 0xff, 0xd9]);
  const jpeg = concatBytes(new Uint8Array([0xff, 0xd8]), app1, com, sof0, sos);

  const result = validateAndSanitizeImageUpload({
    bytes: jpeg,
    declaredMimeType: "image/jpeg",
    fileName: "photo.jpg",
    maxBytes: 8 * 1024 * 1024,
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.mimeType, "image/jpeg");
    assert.equal(result.extension, "jpg");
    const ascii = new TextDecoder("latin1").decode(result.bytes);
    assert.equal(ascii.includes("GPS_COORDS_SECRET"), false);
    assert.equal(ascii.includes("CommentSecret"), false);
    assert.equal(result.bytes[0], 0xff);
    assert.equal(result.bytes[1], 0xd8);
    assert.equal(result.bytes[result.bytes.length - 2], 0xff);
    assert.equal(result.bytes[result.bytes.length - 1], 0xd9);
  }
});

test("strips eXIf and tEXt metadata chunks from PNG uploads", () => {
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = makePngChunk("IHDR", new Uint8Array(13));
  const exif = makePngChunk("eXIf", new TextEncoder().encode("GPS_PNG_LOCATION"));
  const text = makePngChunk("tEXt", new TextEncoder().encode("Author\0Secret"));
  const idat = makePngChunk("IDAT", new Uint8Array([0x08, 0xd7, 0x63, 0x00]));
  const iend = makePngChunk("IEND", new Uint8Array(0));
  const png = concatBytes(sig, ihdr, exif, text, idat, iend);

  const result = validateAndSanitizeImageUpload({
    bytes: png,
    declaredMimeType: "image/png",
    fileName: "diagram.png",
    maxBytes: 8 * 1024 * 1024,
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.mimeType, "image/png");
    assert.equal(result.extension, "png");
    const ascii = new TextDecoder("latin1").decode(result.bytes);
    assert.equal(ascii.includes("eXIf"), false);
    assert.equal(ascii.includes("GPS_PNG_LOCATION"), false);
    assert.equal(ascii.includes("Author\0Secret"), false);
    assert.equal(ascii.includes("IHDR"), true);
    assert.equal(ascii.includes("IDAT"), true);
    assert.equal(ascii.includes("IEND"), true);
  }
});

test("strips EXIF/XMP chunks and clears VP8X flags from WebP uploads", () => {
  const vp8xPayload = new Uint8Array([0x0c, 0, 0, 0, 1, 0, 0, 1, 0, 0]);
  const vp8x = makeWebpChunk("VP8X", vp8xPayload);
  const vp8 = makeWebpChunk("VP8 ", new Uint8Array([0x00, 0x01, 0x02, 0x03]));
  const exif = makeWebpChunk("EXIF", new TextEncoder().encode("CameraSerial123"));
  const xmp = makeWebpChunk("XMP ", new TextEncoder().encode("<xmp>GPS</xmp>"));
  const body = concatBytes(new Uint8Array([0x57, 0x45, 0x42, 0x50]), vp8x, vp8, exif, xmp);
  const riff = new Uint8Array(8);
  riff.set([0x52, 0x49, 0x46, 0x46], 0);
  new DataView(riff.buffer).setUint32(4, body.length, true);
  const webp = concatBytes(riff, body);

  const result = validateAndSanitizeImageUpload({
    bytes: webp,
    declaredMimeType: "image/webp",
    fileName: "preview.webp",
    maxBytes: 8 * 1024 * 1024,
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.mimeType, "image/webp");
    const ascii = new TextDecoder("latin1").decode(result.bytes);
    assert.equal(ascii.includes("CameraSerial123"), false);
    assert.equal(ascii.includes("GPS"), false);
    // VP8X flags at offset 20 should have bits 0x0c cleared
    assert.equal(result.bytes[20] & 0x0c, 0);
    // RIFF header size must equal total bytes - 8
    assert.equal(new DataView(result.bytes.buffer).getUint32(4, true), result.bytes.length - 8);
  }
});

test("rejects spoofed MIME types, mismatched extensions, SVG/HTML payloads, and oversized images", () => {
  const html = new TextEncoder().encode("<svg onload=alert(1)></svg>");
  assert.equal(
    validateAndSanitizeImageUpload({ bytes: html, declaredMimeType: "image/jpeg", fileName: "evil.jpg", maxBytes: 1024 }).ok,
    false,
  );

  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  assert.equal(
    validateAndSanitizeImageUpload({ bytes: jpeg, declaredMimeType: "image/png", fileName: "fake.png", maxBytes: 1024 }).ok,
    false,
  );
  assert.equal(
    validateAndSanitizeImageUpload({ bytes: jpeg, declaredMimeType: "image/jpeg", fileName: "mismatch.png", maxBytes: 1024 }).ok,
    false,
  );
  assert.equal(
    validateAndSanitizeImageUpload({ bytes: jpeg, declaredMimeType: "image/jpeg", fileName: "huge.jpg", maxBytes: 2 }).ok,
    false,
  );
});

test("validates PDF magic bytes, MIME type, extension, and size", () => {
  const validPdf = new TextEncoder().encode("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n");
  const ok = validatePdfUpload({ bytes: validPdf, declaredMimeType: "application/pdf", fileName: "resume.pdf", maxBytes: 1024 * 1024 });
  assert.equal(ok.ok, true);

  assert.equal(
    validatePdfUpload({ bytes: new TextEncoder().encode("not a pdf"), declaredMimeType: "application/pdf", fileName: "resume.pdf", maxBytes: 1024 }).ok,
    false,
  );
  assert.equal(
    validatePdfUpload({ bytes: validPdf, declaredMimeType: "application/pdf", fileName: "resume.exe", maxBytes: 1024 }).ok,
    false,
  );
  assert.equal(
    validatePdfUpload({ bytes: validPdf, declaredMimeType: "text/html", fileName: "resume.pdf", maxBytes: 1024 }).ok,
    false,
  );
});

