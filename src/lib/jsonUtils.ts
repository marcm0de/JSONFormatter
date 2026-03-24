// --- Pretty Print with Syntax Highlighting ---
export function syntaxHighlight(json: string, theme: 'dark' | 'light'): string {
  const colors = theme === 'dark'
    ? { key: '#06b6d4', string: '#a5f3fc', number: '#fbbf24', bool: '#c084fc', null: '#f87171' }
    : { key: '#0891b2', string: '#155e75', number: '#b45309', bool: '#7c3aed', null: '#dc2626' };

  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = colors.number;
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? colors.key : colors.string;
      } else if (/true|false/.test(match)) {
        cls = colors.bool;
      } else if (/null/.test(match)) {
        cls = colors.null;
      }
      const escaped = match.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `<span style="color:${cls}">${escaped}</span>`;
    }
  );
}

// --- JSON Path Builder ---
export function getJsonPath(obj: unknown, targetPath: (string | number)[]): string {
  return '$' + targetPath.map((p) => (typeof p === 'number' ? `[${p}]` : `.${p}`)).join('');
}

// --- JSON Diff ---
export interface DiffResult {
  path: string;
  type: 'added' | 'removed' | 'changed';
  oldValue?: unknown;
  newValue?: unknown;
}

export function jsonDiff(a: unknown, b: unknown, path = '$'): DiffResult[] {
  const results: DiffResult[] = [];

  if (a === b) return results;
  if (a === null || b === null || typeof a !== typeof b) {
    results.push({ path, type: 'changed', oldValue: a, newValue: b });
    return results;
  }
  if (typeof a !== 'object') {
    results.push({ path, type: 'changed', oldValue: a, newValue: b });
    return results;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < maxLen; i++) {
      if (i >= a.length) {
        results.push({ path: `${path}[${i}]`, type: 'added', newValue: b[i] });
      } else if (i >= b.length) {
        results.push({ path: `${path}[${i}]`, type: 'removed', oldValue: a[i] });
      } else {
        results.push(...jsonDiff(a[i], b[i], `${path}[${i}]`));
      }
    }
    return results;
  }
  const aObj = a as Record<string, unknown>;
  const bObj = b as Record<string, unknown>;
  const allKeys = new Set([...Object.keys(aObj), ...Object.keys(bObj)]);
  for (const key of allKeys) {
    const newPath = `${path}.${key}`;
    if (!(key in aObj)) {
      results.push({ path: newPath, type: 'added', newValue: bObj[key] });
    } else if (!(key in bObj)) {
      results.push({ path: newPath, type: 'removed', oldValue: aObj[key] });
    } else {
      results.push(...jsonDiff(aObj[key], bObj[key], newPath));
    }
  }
  return results;
}

// --- JSON to TypeScript ---
export function jsonToTypeScript(obj: unknown, name = 'Root', indent = 0): string {
  const pad = '  '.repeat(indent);
  if (obj === null) return 'null';
  if (Array.isArray(obj)) {
    if (obj.length === 0) return 'unknown[]';
    const itemType = jsonToTypeScript(obj[0], name + 'Item', indent);
    if (typeof obj[0] === 'object' && obj[0] !== null && !Array.isArray(obj[0])) {
      return itemType + '[]';
    }
    return `${itemType}[]`;
  }
  if (typeof obj === 'object') {
    const entries = Object.entries(obj as Record<string, unknown>);
    if (entries.length === 0) return 'Record<string, unknown>';
    const lines = entries.map(([key, val]) => {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`;
      const valType = getTypeString(val, key, indent + 1);
      return `${pad}  ${safeKey}: ${valType};`;
    });
    return `{\n${lines.join('\n')}\n${pad}}`;
  }
  return typeof obj;
}

function getTypeString(val: unknown, key: string, indent: number): string {
  if (val === null) return 'null';
  if (Array.isArray(val)) {
    if (val.length === 0) return 'unknown[]';
    const itemType = getTypeString(val[0], key + 'Item', indent);
    return `${itemType}[]`;
  }
  if (typeof val === 'object') {
    return jsonToTypeScript(val, capitalize(key), indent);
  }
  return typeof val;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function generateFullInterface(json: string): string {
  try {
    const parsed = JSON.parse(json);
    const body = jsonToTypeScript(parsed, 'Root', 0);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return `interface Root ${body}`;
    }
    return `type Root = ${body};`;
  } catch {
    return '// Invalid JSON';
  }
}

// --- JSON to CSV ---
export function jsonToCsv(json: string): string {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return '// Input must be an array of objects';
    }
    const headers = new Set<string>();
    parsed.forEach((item: Record<string, unknown>) => {
      if (typeof item === 'object' && item !== null) {
        Object.keys(item).forEach((k) => headers.add(k));
      }
    });
    const headerArr = Array.from(headers);
    const csvRows = [headerArr.join(',')];
    parsed.forEach((item: Record<string, unknown>) => {
      const row = headerArr.map((h) => {
        const val = item[h];
        if (val === null || val === undefined) return '';
        const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      });
      csvRows.push(row.join(','));
    });
    return csvRows.join('\n');
  } catch {
    return '// Invalid JSON';
  }
}

// --- Flatten JSON ---
export function flattenJson(json: string): string {
  try {
    const parsed = JSON.parse(json);
    const result: Record<string, unknown> = {};

    function recurse(obj: unknown, prefix: string) {
      if (obj === null || obj === undefined) {
        result[prefix] = obj;
        return;
      }
      if (Array.isArray(obj)) {
        if (obj.length === 0) {
          result[prefix] = [];
          return;
        }
        for (let i = 0; i < obj.length; i++) {
          recurse(obj[i], `${prefix}[${i}]`);
        }
        return;
      }
      if (typeof obj === 'object') {
        const entries = Object.entries(obj as Record<string, unknown>);
        if (entries.length === 0) {
          result[prefix] = {};
          return;
        }
        for (const [key, val] of entries) {
          const newKey = prefix ? `${prefix}.${key}` : key;
          recurse(val, newKey);
        }
        return;
      }
      result[prefix] = obj;
    }

    recurse(parsed, '');
    // Format output as aligned key-value pairs
    const entries = Object.entries(result);
    if (entries.length === 0) return '{}';
    const maxKeyLen = Math.max(...entries.map(([k]) => k.length));
    return entries
      .map(([k, v]) => `${k.padEnd(maxKeyLen)}  →  ${JSON.stringify(v)}`)
      .join('\n');
  } catch {
    return '// Invalid JSON';
  }
}

// --- Validate with line numbers ---
export function validateJson(input: string): { valid: boolean; error?: string; line?: number } {
  if (!input.trim()) return { valid: true };
  try {
    JSON.parse(input);
    return { valid: true };
  } catch (e) {
    const msg = (e as Error).message;
    const posMatch = msg.match(/position (\d+)/i);
    let line: number | undefined;
    if (posMatch) {
      const pos = parseInt(posMatch[1]);
      line = input.substring(0, pos).split('\n').length;
    }
    return { valid: false, error: msg, line };
  }
}
