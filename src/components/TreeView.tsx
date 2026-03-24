'use client';
import { useStore } from '@/store/useStore';
import { useState, useMemo, useCallback } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

const typeColors: Record<string, string> = {
  string: 'text-cyan-300',
  number: 'text-yellow-400',
  boolean: 'text-purple-400',
  null: 'text-red-400',
  object: 'text-gray-400',
  array: 'text-gray-400',
};

const typeBadges: Record<string, string> = {
  string: 'str',
  number: 'num',
  boolean: 'bool',
  null: 'null',
  object: 'obj',
  array: 'arr',
};

function TreeNode({ name, value, path }: { name: string | number; value: unknown; path: (string | number)[] }) {
  const [expanded, setExpanded] = useState(true);
  const { setJsonPath } = useStore();

  const jsonPathStr = '$' + path.map((p) => (typeof p === 'number' ? `[${p}]` : `.${p}`)).join('');

  const handleClick = useCallback(() => {
    setJsonPath(jsonPathStr);
  }, [jsonPathStr, setJsonPath]);

  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  const isExpandable = type === 'object' || type === 'array';

  if (!isExpandable) {
    return (
      <div className="flex items-center gap-1.5 py-0.5 hover:bg-gray-700/30 rounded px-1 cursor-pointer group" onClick={handleClick}>
        <span className="w-4" />
        <span className="text-cyan-400 text-xs">{typeof name === 'string' ? `"${name}"` : name}:</span>
        <span className={`${typeColors[type]} text-xs`}>
          {type === 'string' ? `"${String(value)}"` : String(value)}
        </span>
        <span className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 ml-1">{typeBadges[type]}</span>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((v, i) => ({ key: i, value: v }))
    : Object.entries(value as Record<string, unknown>).map(([k, v]) => ({ key: k, value: v }));

  const count = entries.length;

  return (
    <div>
      <div
        className="flex items-center gap-1 py-0.5 hover:bg-gray-700/30 rounded px-1 cursor-pointer group"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown className="w-3.5 h-3.5 text-gray-500" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-500" />}
        <span className="text-cyan-400 text-xs" onClick={(e) => { e.stopPropagation(); handleClick(); }}>
          {typeof name === 'string' ? `"${name}"` : name}:
        </span>
        <span className="text-gray-500 text-xs">
          {type === 'array' ? `[${count}]` : `{${count}}`}
        </span>
        <span className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 ml-1">{typeBadges[type]}</span>
      </div>
      {expanded && (
        <div className="ml-4 border-l border-gray-700/50">
          {entries.map((entry) => (
            <TreeNode
              key={String(entry.key)}
              name={entry.key}
              value={entry.value}
              path={[...path, entry.key]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TreeView() {
  const { input } = useStore();

  const parsed = useMemo(() => {
    try {
      return JSON.parse(input);
    } catch {
      return null;
    }
  }, [input]);

  if (parsed === null) return <div className="text-gray-500 text-sm">Invalid JSON</div>;

  return (
    <div className="font-mono text-sm">
      <TreeNode name="root" value={parsed} path={[]} />
    </div>
  );
}
