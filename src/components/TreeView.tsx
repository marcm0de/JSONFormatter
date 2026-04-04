'use client';
import { useStore } from '@/store/useStore';
import { useState, useMemo, useCallback } from 'react';
import { ChevronRight, Search, ChevronsDown, ChevronsUp, Copy, Check } from 'lucide-react';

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

function countNodes(value: unknown): number {
  if (value === null || typeof value !== 'object') return 1;
  if (Array.isArray(value)) return 1 + value.reduce((s: number, v) => s + countNodes(v), 0);
  return 1 + Object.values(value as Record<string, unknown>).reduce((s: number, v) => s + countNodes(v), 0);
}

function TreeNode({
  name,
  value,
  path,
  filter,
  defaultExpanded,
}: {
  name: string | number;
  value: unknown;
  path: (string | number)[];
  filter: string;
  defaultExpanded: boolean | null;
}) {
  const [localExpanded, setLocalExpanded] = useState(true);
  const { setJsonPath } = useStore();

  // defaultExpanded=null means use local state; true/false means override
  const expanded = defaultExpanded !== null ? defaultExpanded : localExpanded;

  const jsonPathStr = '$' + path.map((p) => (typeof p === 'number' ? `[${p}]` : `.${p}`)).join('');

  const handleClick = useCallback(() => {
    setJsonPath(jsonPathStr);
  }, [jsonPathStr, setJsonPath]);

  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  const isExpandable = type === 'object' || type === 'array';

  // Check if this node or descendants match filter
  const matchesFilter = useMemo(() => {
    if (!filter) return true;
    const lf = filter.toLowerCase();
    const nameStr = String(name).toLowerCase();
    if (nameStr.includes(lf)) return true;
    if (!isExpandable) {
      return String(value).toLowerCase().includes(lf);
    }
    // For objects/arrays, check all descendants
    const checkDescendants = (v: unknown): boolean => {
      if (v === null || typeof v !== 'object') return String(v).toLowerCase().includes(lf);
      if (Array.isArray(v)) return v.some((item) => checkDescendants(item));
      return Object.entries(v as Record<string, unknown>).some(
        ([k, val]) => k.toLowerCase().includes(lf) || checkDescendants(val)
      );
    };
    return checkDescendants(value);
  }, [filter, name, value, isExpandable]);

  if (!matchesFilter) return null;

  if (!isExpandable) {
    const displayValue = type === 'string' ? `"${String(value)}"` : String(value);
    const isHighlighted = filter && (String(name).toLowerCase().includes(filter.toLowerCase()) || String(value).toLowerCase().includes(filter.toLowerCase()));
    return (
      <div
        className={`flex items-center gap-1.5 py-0.5 hover:bg-gray-700/30 rounded px-1 cursor-pointer group ${isHighlighted ? 'bg-yellow-500/10' : ''}`}
        onClick={handleClick}
      >
        <span className="w-4" />
        <span className="text-cyan-400 text-xs">{typeof name === 'string' ? `"${name}"` : name}:</span>
        <span className={`${typeColors[type]} text-xs truncate max-w-[300px]`}>{displayValue}</span>
        <span className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 ml-1">{typeBadges[type]}</span>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((v, i) => ({ key: i, value: v }))
    : Object.entries(value as Record<string, unknown>).map(([k, v]) => ({ key: k, value: v }));

  const count = entries.length;
  const nodeCount = countNodes(value) - 1;

  return (
    <div>
      <div
        className="flex items-center gap-1 py-0.5 hover:bg-gray-700/30 rounded px-1 cursor-pointer group"
        onClick={() => setLocalExpanded(!localExpanded)}
      >
        <ChevronRight className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ease-out ${expanded ? 'rotate-90' : 'rotate-0'}`} />
        <span className="text-cyan-400 text-xs" onClick={(e) => { e.stopPropagation(); handleClick(); }}>
          {typeof name === 'string' ? `"${name}"` : name}:
        </span>
        <span className="text-gray-500 text-xs">
          {type === 'array' ? `[${count}]` : `{${count}}`}
        </span>
        {nodeCount > count && (
          <span className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 ml-1">{nodeCount} nodes</span>
        )}
        <span className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 ml-1">{typeBadges[type]}</span>
      </div>
      <div
        className="ml-4 border-l border-gray-700/50 overflow-hidden transition-all duration-200 ease-out"
        style={{
          maxHeight: expanded ? `${entries.length * 200}px` : '0px',
          opacity: expanded ? 1 : 0,
          transform: expanded ? 'translateY(0)' : 'translateY(-4px)',
        }}
      >
        {entries.map((entry) => (
          <TreeNode
            key={String(entry.key)}
            name={entry.key}
            value={entry.value}
            path={[...path, entry.key]}
            filter={filter}
            defaultExpanded={defaultExpanded}
          />
        ))}
      </div>
    </div>
  );
}

export default function TreeView() {
  const { input } = useStore();
  const [filter, setFilter] = useState('');
  const [globalExpand, setGlobalExpand] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => {
    try {
      return JSON.parse(input);
    } catch {
      return null;
    }
  }, [input]);

  const stats = useMemo(() => {
    if (parsed === null) return null;
    const totalNodes = countNodes(parsed);
    const depth = (val: unknown, d: number): number => {
      if (val === null || typeof val !== 'object') return d;
      if (Array.isArray(val)) return val.length === 0 ? d : Math.max(...val.map((v) => depth(v, d + 1)));
      const vals = Object.values(val as Record<string, unknown>);
      return vals.length === 0 ? d : Math.max(...vals.map((v) => depth(v, d + 1)));
    };
    return { nodes: totalNodes, depth: depth(parsed, 0) };
  }, [parsed]);

  const handleCopyPath = async () => {
    const path = useStore.getState().jsonPath;
    if (!path) return;
    await navigator.clipboard.writeText(path);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (parsed === null) return <div className="text-gray-500 text-sm p-4">Invalid JSON</div>;

  return (
    <div className="flex flex-col h-full">
      {/* Tree toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-700/50">
        <div className="flex items-center gap-1.5 flex-1 bg-gray-800/50 rounded-md px-2 py-1">
          <Search className="w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter keys/values..."
            className="bg-transparent text-xs outline-none flex-1 placeholder:text-gray-600"
          />
        </div>
        <button
          onClick={() => setGlobalExpand(true)}
          className="p-1 rounded hover:bg-gray-700/50 text-gray-400 hover:text-gray-200"
          title="Expand all"
        >
          <ChevronsDown className="w-4 h-4" />
        </button>
        <button
          onClick={() => setGlobalExpand(false)}
          className="p-1 rounded hover:bg-gray-700/50 text-gray-400 hover:text-gray-200"
          title="Collapse all"
        >
          <ChevronsUp className="w-4 h-4" />
        </button>
        <button onClick={() => setGlobalExpand(null)} className="text-[10px] text-gray-500 hover:text-gray-300 px-1">
          Reset
        </button>
        <button onClick={handleCopyPath} className="p-1 rounded hover:bg-gray-700/50 text-gray-400 hover:text-gray-200" title="Copy JSON path">
          {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      {/* Stats bar */}
      {stats && (
        <div className="flex items-center gap-3 px-3 py-1 text-[10px] text-gray-500 border-b border-gray-700/30">
          <span>{stats.nodes} nodes</span>
          <span>depth: {stats.depth}</span>
          {filter && <span className="text-yellow-500">filtering: &quot;{filter}&quot;</span>}
        </div>
      )}
      {/* Tree */}
      <div className="flex-1 overflow-auto p-4 font-mono text-sm">
        <TreeNode name="root" value={parsed} path={[]} filter={filter} defaultExpanded={globalExpand} />
      </div>
    </div>
  );
}
