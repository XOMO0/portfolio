export type ImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export type ValidatedImageUpload = {
  ok: true;
  mimeType: ImageMimeType;
  extension: "jpg" | "png" | "webp";
  bytes: Uint8Array;
};

export type ValidatedPdfUpload = {
  ok: true;
  mimeType: "application/pdf";
  extension: "pdf";
  bytes: Uint8Array;
};

export type UploadValidationError = {
  ok: false;
  message: string;
};

const IMAGE_EXTENSIONS: Record<ImageMimeType, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
};

const CANONICAL_IMAGE_EXTENSION: Record<ImageMimeType, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function getFileExtension(filename: string): string {
  const base = filename.trim().split(/[/\\]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1).toLowerCase();
}

export function detectImageMimeType(bytes: Uint8Array): ImageMimeType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Strips EXIF, XMP, IPTC, ICC/GPS and comment metadata segments from a JPEG stream
 * without re-encoding image pixels.
 */
export function stripJpegMetadata(bytes: Uint8Array): Uint8Array | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;

  const parts: Uint8Array[] = [bytes.slice(0, 2)];
  let offset = 2;

  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.length) break;

    const marker = bytes[offset];
    offset++;

    // Standalone markers without length
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      parts.push(new Uint8Array([0xff, marker]));
      continue;
    }

    if (marker === 0xd9) {
      parts.push(new Uint8Array([0xff, 0xd9]));
      break;
    }

    // Start of Scan: copy compressed entropy stream through EOI (0xFFD9), dropping any trailing data
    if (marker === 0xda) {
      const sosStart = offset - 2;
      let eoiIndex = -1;
      for (let i = bytes.length - 2; i >= sosStart; i--) {
        if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) {
          eoiIndex = i + 2;
          break;
        }
      }
      parts.push(bytes.slice(sosStart, eoiIndex > sosStart ? eoiIndex : bytes.length));
      break;
    }

    if (offset + 2 > bytes.length) return null;
    const length = (bytes[offset] << 8) | bytes[offset + 1];
    if (length < 2 || offset + length > bytes.length) return null;

    // Strip APP1 (EXIF/XMP/GPS), APP2..APP13 (ICC/IPTC), APP15, and COM (0xFE) comments.
    // Keep APP0 (JFIF) and APP14 (Adobe color transform) plus structural/coding markers.
    const isStrippedMetadata =
      (marker >= 0xe1 && marker <= 0xef && marker !== 0xee) || marker === 0xfe;

    if (!isStrippedMetadata) {
      parts.push(bytes.slice(offset - 2, offset + length));
    }

    offset += length;
  }

  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of parts) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

/**
 * Strips eXIf, tEXt, zTXt, iTXt, and tIME chunks from a PNG file.
 */
export function stripPngMetadata(bytes: Uint8Array): Uint8Array | null {
  if (bytes.length < 8) return null;
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== sig[i]) return null;
  }

  const stripChunks = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);
  const parts: Uint8Array[] = [bytes.slice(0, 8)];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  let sawIhdr = false;
  let sawIend = false;

  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const chunkTotal = 12 + length;
    if (offset + chunkTotal > bytes.length) return null;

    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7],
    );
    if (type === "IHDR") sawIhdr = true;
    if (type === "IEND") sawIend = true;

    if (!stripChunks.has(type)) {
      parts.push(bytes.slice(offset, offset + chunkTotal));
    }

    offset += chunkTotal;
    if (type === "IEND") break;
  }

  if (!sawIhdr || !sawIend) return null;
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of parts) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

/**
 * Strips EXIF and XMP chunks from a WebP RIFF container and updates VP8X flags + RIFF size.
 */
export function stripWebpMetadata(bytes: Uint8Array): Uint8Array | null {
  if (bytes.length < 12) return null;
  const header = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (header !== "RIFF" || webp !== "WEBP") return null;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [bytes.slice(0, 12)];
  let offset = 12;

  while (offset + 8 <= bytes.length) {
    const fourcc = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3],
    );
    const chunkSize = view.getUint32(offset + 4, true);
    const paddedSize = chunkSize + (chunkSize % 2);
    const totalChunk = 8 + paddedSize;
    if (offset + totalChunk > bytes.length) return null;

    if (fourcc !== "EXIF" && fourcc !== "XMP ") {
      const chunk = bytes.slice(offset, offset + totalChunk);
      if (fourcc === "VP8X" && chunkSize >= 4) {
        // Clear EXIF (bit 3: 0x08) and XMP (bit 2: 0x04) metadata flags in VP8X
        chunk[8] = chunk[8] & ~0x0c;
      }
      parts.push(chunk);
    }

    offset += totalChunk;
  }

  const total = parts.reduce((sum, part) => sum + part.length, 0);
  if (total <= 12) return null;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of parts) {
    out.set(part, pos);
    pos += part.length;
  }
  new DataView(out.buffer).setUint32(4, total - 8, true);
  return out;
}

export function validateAndSanitizeImageUpload(input: {
  bytes: Uint8Array;
  declaredMimeType: string;
  fileName: string;
  maxBytes: number;
}): ValidatedImageUpload | UploadValidationError {
  const { bytes, declaredMimeType, fileName, maxBytes } = input;
  if (bytes.length === 0 || bytes.length > maxBytes) {
    return {
      ok: false,
      message: `Image must be non-empty and under ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    };
  }

  const detected = detectImageMimeType(bytes);
  if (!detected) {
    return { ok: false, message: "Only valid JPG, PNG, or WebP images are allowed." };
  }

  const normalizedMime = declaredMimeType.toLowerCase().trim();
  if (normalizedMime && normalizedMime !== detected) {
    return { ok: false, message: "Image MIME type does not match its file contents." };
  }

  const ext = getFileExtension(fileName);
  if (ext && !IMAGE_EXTENSIONS[detected].includes(ext)) {
    return { ok: false, message: "Image file extension does not match its file contents." };
  }

  const stripped =
    detected === "image/jpeg"
      ? stripJpegMetadata(bytes)
      : detected === "image/png"
        ? stripPngMetadata(bytes)
        : stripWebpMetadata(bytes);

  if (!stripped || stripped.length === 0) {
    return { ok: false, message: "The uploaded image appears corrupted." };
  }

  return {
    ok: true,
    mimeType: detected,
    extension: CANONICAL_IMAGE_EXTENSION[detected],
    bytes: stripped,
  };
}

export function validatePdfUpload(input: {
  bytes: Uint8Array;
  declaredMimeType: string;
  fileName: string;
  maxBytes: number;
}): ValidatedPdfUpload | UploadValidationError {
  const { bytes, declaredMimeType, fileName, maxBytes } = input;
  if (bytes.length === 0 || bytes.length > maxBytes) {
    return {
      ok: false,
      message: `PDF must be non-empty and under ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    };
  }

  const normalizedMime = declaredMimeType.toLowerCase().trim();
  if (normalizedMime !== "application/pdf") {
    return { ok: false, message: "Only PDF files are allowed." };
  }

  const ext = getFileExtension(fileName);
  if (ext && ext !== "pdf") {
    return { ok: false, message: "File extension must be .pdf." };
  }

  if (bytes.length < 5 || new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
    return { ok: false, message: "File contents do not match a valid PDF document." };
  }

  return {
    ok: true,
    mimeType: "application/pdf",
    extension: "pdf",
    bytes,
  };
}

