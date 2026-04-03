// Lightweight JSON ↔ YAML converter (no external deps)

export function jsonToYaml(obj: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);

  if (obj === null) return 'null';
  if (obj === undefined) return '~';
  if (typeof obj === 'boolean') return obj ? 'true' : 'false';
  if (typeof obj === 'number') return String(obj);
  if (typeof obj === 'string') {
    if (
      obj === '' ||
      obj.includes('\n') ||
      obj.includes(':') ||
      obj.includes('#') ||
      obj.startsWith('{') ||
      obj.startsWith('[') ||
      obj.startsWith('"') ||
      obj.startsWith("'") ||
      /^(true|false|null|~|yes|no|on|off)$/i.test(obj) ||
      /^[\d.eE+-]+$/.test(obj)
    ) {
      return JSON.stringify(obj);
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    const lines: string[] = [];
    for (const item of obj) {
      if (typeof item === 'object' && item !== null) {
        const inner = jsonToYaml(item, indent + 1);
        const firstLine = inner.split('\n')[0];
        const rest = inner.split('\n').slice(1);
        lines.push(`${pad}- ${firstLine}`);
        for (const r of rest) {
          lines.push(`${pad}  ${r}`);
        }
      } else {
        lines.push(`${pad}- ${jsonToYaml(item, indent + 1)}`);
      }
    }
    return lines.join('\n');
  }

  if (typeof obj === 'object') {
    const entries = Object.entries(obj as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    const lines: string[] = [];
    for (const [key, val] of entries) {
      const safeKey = /^[a-zA-Z_][a-zA-Z0-9_.-]*$/.test(key) ? key : JSON.stringify(key);
      if (typeof val === 'object' && val !== null && (Array.isArray(val) ? val.length > 0 : Object.keys(val as object).length > 0)) {
        lines.push(`${pad}${safeKey}:`);
        const inner = jsonToYaml(val, indent + 1);
        lines.push(inner);
      } else {
        lines.push(`${pad}${safeKey}: ${jsonToYaml(val, indent + 1)}`);
      }
    }
    return lines.join('\n');
  }

  return String(obj);
}

export function yamlToJson(yaml: string): unknown {
  const lines = yaml.split('\n');
  const result = parseYamlLines(lines, 0);
  return result.value;
}

interface ParseResult {
  value: unknown;
  consumed: number;
}

function parseYamlLines(lines: string[], startIdx: number): ParseResult {
  if (startIdx >= lines.length) return { value: null, consumed: 0 };

  // Find first non-empty line
  let idx = startIdx;
  while (idx < lines.length && lines[idx].trim() === '') idx++;
  if (idx >= lines.length) return { value: null, consumed: idx - startIdx };

  const firstLine = lines[idx];
  const baseIndent = firstLine.search(/\S/);

  // Check if it's an array (first non-empty starts with -)
  if (firstLine.trim().startsWith('- ')) {
    return parseYamlArray(lines, idx, baseIndent);
  }

  // Check if it's a mapping (has key: value)
  if (firstLine.includes(':')) {
    return parseYamlObject(lines, idx, baseIndent);
  }

  // Scalar
  return { value: parseScalar(firstLine.trim()), consumed: idx - startIdx + 1 };
}

function parseYamlArray(lines: string[], startIdx: number, baseIndent: number): ParseResult {
  const arr: unknown[] = [];
  let idx = startIdx;

  while (idx < lines.length) {
    const line = lines[idx];
    if (line.trim() === '') { idx++; continue; }
    const indent = line.search(/\S/);
    if (indent < baseIndent) break;
    if (indent > baseIndent) break;

    if (line.trim().startsWith('- ')) {
      const afterDash = line.substring(line.indexOf('- ') + 2);
      if (afterDash.includes(':') && !afterDash.startsWith('"') && !afterDash.startsWith("'")) {
        // Inline object start
        const subLines = [' '.repeat(baseIndent + 2) + afterDash, ...collectBlock(lines, idx + 1, baseIndent + 2)];
        const result = parseYamlLines(subLines, 0);
        arr.push(result.value);
        idx += 1 + collectBlock(lines, idx + 1, baseIndent + 2).length;
      } else {
        arr.push(parseScalar(afterDash));
        idx++;
      }
    } else {
      break;
    }
  }

  return { value: arr, consumed: idx - startIdx };
}

function parseYamlObject(lines: string[], startIdx: number, baseIndent: number): ParseResult {
  const obj: Record<string, unknown> = {};
  let idx = startIdx;

  while (idx < lines.length) {
    const line = lines[idx];
    if (line.trim() === '') { idx++; continue; }
    const indent = line.search(/\S/);
    if (indent < baseIndent) break;
    if (indent > baseIndent) break;

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) break;

    let key = line.substring(indent, colonIdx).trim();
    if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
      key = key.slice(1, -1);
    }

    const afterColon = line.substring(colonIdx + 1).trim();

    if (afterColon === '' || afterColon === '|' || afterColon === '>') {
      // Block value - look at next lines
      const block = collectBlock(lines, idx + 1, baseIndent + 2);
      if (block.length > 0) {
        const result = parseYamlLines([...block.map(l => l)], 0);
        obj[key] = result.value;
        idx += 1 + block.length;
      } else {
        obj[key] = null;
        idx++;
      }
    } else {
      obj[key] = parseScalar(afterColon);
      idx++;
    }
  }

  return { value: obj, consumed: idx - startIdx };
}

function collectBlock(lines: string[], startIdx: number, minIndent: number): string[] {
  const block: string[] = [];
  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') { block.push(line); continue; }
    const indent = line.search(/\S/);
    if (indent < minIndent) break;
    block.push(line);
  }
  // Trim trailing empty lines
  while (block.length > 0 && block[block.length - 1].trim() === '') block.pop();
  return block;
}

function parseScalar(s: string): unknown {
  if (s === 'null' || s === '~') return null;
  if (s === 'true' || s === 'yes' || s === 'on') return true;
  if (s === 'false' || s === 'no' || s === 'off') return false;
  if (s === '[]') return [];
  if (s === '{}') return {};
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  // Number
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s)) {
    const n = Number(s);
    if (!isNaN(n)) return n;
  }
  // Inline array
  if (s.startsWith('[') && s.endsWith(']')) {
    try { return JSON.parse(s); } catch { /* ignore */ }
  }
  // Inline object
  if (s.startsWith('{') && s.endsWith('}')) {
    try { return JSON.parse(s); } catch { /* ignore */ }
  }
  return s;
}

export function convertJsonStringToYaml(jsonStr: string): string {
  try {
    const parsed = JSON.parse(jsonStr);
    return jsonToYaml(parsed);
  } catch {
    return '# Invalid JSON input';
  }
}
