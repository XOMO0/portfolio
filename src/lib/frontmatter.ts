type YamlLine = { indent: number; text: string };

function parseScalar(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "null" || trimmed === "~") return null;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    const inner = trimmed.slice(1, -1);
    return trimmed.startsWith('"') ? inner.replace(/\\"/g, '"').replace(/\\n/g, "\n") : inner.replace(/''/g, "'");
  }

  if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed;
    }
  }

  return trimmed;
}

function splitKeyValue(text: string): [string, string] | null {
  const colonIdx = text.indexOf(":");
  if (colonIdx <= 0) return null;
  const key = text.slice(0, colonIdx).trim();
  const rest = text.slice(colonIdx + 1).trim();
  return [key, rest];
}

function parseBlock(lines: YamlLine[], start: number, minIndent: number): { value: unknown; nextIndex: number } {
  if (start >= lines.length) return { value: null, nextIndex: start };
  const first = lines[start];

  if (first.text.startsWith("- ") || first.text === "-") {
    const items: unknown[] = [];
    let i = start;
    while (i < lines.length && lines[i].indent === first.indent && (lines[i].text.startsWith("- ") || lines[i].text === "-")) {
      const afterDash = lines[i].text.slice(1).trim();
      if (!afterDash) {
        const nested = parseBlock(lines, i + 1, first.indent + 1);
        items.push(nested.value);
        i = nested.nextIndex;
        continue;
      }

      const kv = splitKeyValue(afterDash);
      if (kv) {
        const obj: Record<string, unknown> = {};
        const [k, v] = kv;
        if (v === "") {
          const nested = parseBlock(lines, i + 1, first.indent + 2);
          obj[k] = nested.value;
          i = nested.nextIndex;
        } else {
          obj[k] = parseScalar(v);
          i++;
        }
        while (i < lines.length && lines[i].indent > first.indent) {
          const subKv = splitKeyValue(lines[i].text);
          if (!subKv) {
            i++;
            continue;
          }
          const [sk, sv] = subKv;
          if (sv === "") {
            const nested = parseBlock(lines, i + 1, lines[i].indent + 1);
            obj[sk] = nested.value;
            i = nested.nextIndex;
          } else {
            obj[sk] = parseScalar(sv);
            i++;
          }
        }
        items.push(obj);
      } else {
        items.push(parseScalar(afterDash));
        i++;
      }
    }
    return { value: items, nextIndex: i };
  }

  const obj: Record<string, unknown> = {};
  let i = start;
  while (i < lines.length && lines[i].indent >= minIndent) {
    if (lines[i].indent > minIndent && !splitKeyValue(lines[i].text)) {
      i++;
      continue;
    }
    if (lines[i].indent < minIndent) break;
    const kv = splitKeyValue(lines[i].text);
    if (!kv) {
      i++;
      continue;
    }
    const [key, rest] = kv;
    if (rest === "") {
      if (i + 1 < lines.length && lines[i + 1].indent > lines[i].indent) {
        const nested = parseBlock(lines, i + 1, lines[i + 1].indent);
        obj[key] = nested.value;
        i = nested.nextIndex;
      } else {
        obj[key] = null;
        i++;
      }
    } else {
      obj[key] = parseScalar(rest);
      i++;
    }
  }
  return { value: obj, nextIndex: i };
}

export function parseFrontmatter(raw: string): { data: Record<string, unknown>; content: string } {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, content: normalized.trim() };
  }

  const endMarker = normalized.indexOf("\n---\n", 4);
  const endAtEof = endMarker === -1 && normalized.endsWith("\n---") ? normalized.length - 4 : -1;
  const endIndex = endMarker !== -1 ? endMarker : endAtEof;
  if (endIndex === -1) {
    throw new Error("Unclosed YAML frontmatter block (missing closing ---).");
  }

  const yamlText = normalized.slice(4, endIndex);
  const body = endMarker !== -1 ? normalized.slice(endIndex + 5).trim() : "";

  const parsedLines: YamlLine[] = [];
  for (const line of yamlText.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const indent = line.length - line.trimStart().length;
    parsedLines.push({ indent, text: trimmed });
  }

  if (!parsedLines.length) return { data: {}, content: body };
  const { value } = parseBlock(parsedLines, 0, parsedLines[0].indent);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("YAML frontmatter must evaluate to a key-value object.");
  }

  return { data: value as Record<string, unknown>, content: body };
}

