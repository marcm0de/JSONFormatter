'use client';
import { useStore } from '@/store/useStore';
import { syntaxHighlight, generateFullInterface, jsonToCsv, jsonDiff, flattenJson, DiffResult } from '@/lib/jsonUtils';
import { convertJsonStringToYaml } from '@/lib/yamlUtils';
import TreeView from './TreeView';
import { Copy, Check } from 'lucide-react';
import { useState, useMemo } from 'react';

export default function OutputPanel() {
  const { input, tab, minified, toggleMinified, theme, diffInput, jsonPath } = useStore();
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input.trim()) return '';
    try {
      const parsed = JSON.parse(input);
      switch (tab) {
        case 'format':
          return minified ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
        case 'typescript':
          return generateFullInterface(input);
        case 'csv':
          return jsonToCsv(input);
        case 'flatten':
          return flattenJson(input);
        case 'yaml':
          return convertJsonStringToYaml(input);
        default:
          return JSON.stringify(parsed, null, 2);
      }
    } catch {
      return '';
    }
  }, [input, tab, minified]);

  const diffResults = useMemo<DiffResult[]>(() => {
    if (tab !== 'diff' || !input.trim() || !diffInput.trim()) return [];
    try {
      const a = JSON.parse(input);
      const b = JSON.parse(diffInput);
      return jsonDiff(a, b);
    } catch {
      return [];
    }
  }, [tab, input, diffInput]);

  const highlighted = useMemo(() => {
    if (tab === 'format' && output) return syntaxHighlight(output, theme);
    if (tab === 'typescript' && output) return output;
    if (tab === 'csv' && output) return output;
    return '';
  }, [tab, output, theme]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const renderContent = () => {
    if (!input.trim()) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500 text-sm">
          Paste JSON on the left to get started
        </div>
      );
    }

    try {
      JSON.parse(input);
    } catch {
      return (
        <div className="flex items-center justify-center h-full text-red-400 text-sm">
          Fix JSON errors to see output
        </div>
      );
    }

    if (tab === 'tree') {
      return (
        <div className="p-4 overflow-auto h-full">
          <TreeView />
        </div>
      );
    }

    if (tab === 'diff') {
      if (!diffInput.trim()) {
        return (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            Paste modified JSON below the original to compare
          </div>
        );
      }
      return (
        <div className="p-4 overflow-auto h-full font-mono text-sm">
          {diffResults.length === 0 ? (
            <div className="text-green-400">✓ No differences found</div>
          ) : (
            <div className="space-y-2">
              <div className="text-gray-400 text-xs mb-3">{diffResults.length} difference{diffResults.length !== 1 ? 's' : ''} found</div>
              {diffResults.map((d, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-md border ${
                    d.type === 'added' ? 'border-green-500/30 bg-green-500/10' :
                    d.type === 'removed' ? 'border-red-500/30 bg-red-500/10' :
                    'border-yellow-500/30 bg-yellow-500/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold uppercase ${
                      d.type === 'added' ? 'text-green-400' :
                      d.type === 'removed' ? 'text-red-400' :
                      'text-yellow-400'
                    }`}>{d.type}</span>
                    <span className="text-cyan-400 text-xs">{d.path}</span>
                  </div>
                  {d.type === 'changed' && (
                    <div className="mt-1 text-xs">
                      <span className="text-red-300 line-through">{JSON.stringify(d.oldValue)}</span>
                      {' → '}
                      <span className="text-green-300">{JSON.stringify(d.newValue)}</span>
                    </div>
                  )}
                  {d.type === 'added' && <div className="mt-1 text-xs text-green-300">{JSON.stringify(d.newValue)}</div>}
                  {d.type === 'removed' && <div className="mt-1 text-xs text-red-300">{JSON.stringify(d.oldValue)}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <pre
        className="p-4 overflow-auto h-full font-mono text-sm whitespace-pre-wrap"
        dangerouslySetInnerHTML={tab === 'format' ? { __html: highlighted } : undefined}
      >
        {tab !== 'format' ? output : undefined}
      </pre>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-700/50">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Output</span>
        {jsonPath && (
          <span className="text-xs text-cyan-400 font-mono bg-cyan-500/10 px-2 py-0.5 rounded">
            {jsonPath}
          </span>
        )}
        <div className="flex-1" />
        {tab === 'format' && (
          <button
            onClick={toggleMinified}
            className="text-xs px-2 py-1 rounded bg-gray-700/50 hover:bg-gray-600/50 transition-colors"
          >
            {minified ? 'Beautify' : 'Minify'}
          </button>
        )}
        <button onClick={handleCopy} className="tool-btn" title="Copy output">
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      {renderContent()}
    </div>
  );
}
