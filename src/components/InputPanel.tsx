'use client';
import { useStore } from '@/store/useStore';
import { Upload, Link, History, Trash2, Clipboard } from 'lucide-react';
import { useRef, useState, useCallback } from 'react';

export default function InputPanel() {
  const { input, setInput, addToHistory, history, loadFromHistory, clearHistory, error, tab, diffInput, setDiffInput } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrl, setShowUrl] = useState(false);
  const [fetching, setFetching] = useState(false);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInput(text);
      addToHistory(text);
    } catch { /* clipboard blocked */ }
  }, [setInput, addToHistory]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setInput(text);
      addToHistory(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [setInput, addToHistory]);

  const handleUrlFetch = useCallback(async () => {
    if (!urlInput.trim()) return;
    setFetching(true);
    try {
      const res = await fetch(urlInput);
      const text = await res.text();
      setInput(text);
      addToHistory(text);
      setShowUrl(false);
      setUrlInput('');
    } catch (err) {
      setInput(`// Failed to fetch: ${(err as Error).message}`);
    } finally {
      setFetching(false);
    }
  }, [urlInput, setInput, addToHistory]);

  const handleFormat = useCallback(() => {
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, 2);
      setInput(formatted);
    } catch { /* invalid */ }
  }, [input, setInput]);

  const isDiff = tab === 'diff';

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-700/50">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          {isDiff ? 'Original JSON' : 'Input'}
        </span>
        <div className="flex-1" />
        <button onClick={handlePaste} className="tool-btn" title="Paste from clipboard">
          <Clipboard className="w-4 h-4" />
        </button>
        <button onClick={() => fileRef.current?.click()} className="tool-btn" title="Upload .json file">
          <Upload className="w-4 h-4" />
        </button>
        <button onClick={() => setShowUrl(!showUrl)} className="tool-btn" title="Fetch from URL">
          <Link className="w-4 h-4" />
        </button>
        <button onClick={() => setShowHistory(!showHistory)} className="tool-btn relative" title="History">
          <History className="w-4 h-4" />
          {history.length > 0 && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-cyan-500 text-[9px] rounded-full flex items-center justify-center">
              {history.length}
            </span>
          )}
        </button>
        <button onClick={handleFormat} className="tool-btn" title="Auto-format">
          <Trash2 className="w-4 h-4" />
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleFileUpload} />
      </div>

      {showUrl && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-700/50 bg-gray-800/50">
          <input
            type="url"
            placeholder="https://api.example.com/data.json"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUrlFetch()}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-500"
          />
          <button onClick={handleUrlFetch} disabled={fetching} className="text-xs px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded hover:bg-cyan-500/30 disabled:opacity-50">
            {fetching ? 'Loading...' : 'Fetch'}
          </button>
        </div>
      )}

      {showHistory && history.length > 0 && (
        <div className="border-b border-gray-700/50 bg-gray-800/50 max-h-48 overflow-y-auto">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="text-xs text-gray-400">Recent</span>
            <button onClick={clearHistory} className="text-xs text-red-400 hover:text-red-300">Clear</button>
          </div>
          {history.map((h) => (
            <button
              key={h.id}
              onClick={() => { loadFromHistory(h.id); setShowHistory(false); }}
              className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-700/50 truncate font-mono"
            >
              {h.label}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="px-3 py-2 text-xs text-red-400 bg-red-500/10 border-b border-red-500/20 font-mono">
          ⚠ {error}
        </div>
      )}

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder='Paste or type JSON here...'
        className="flex-1 bg-transparent resize-none p-4 font-mono text-sm outline-none placeholder:text-gray-500"
        spellCheck={false}
      />

      {isDiff && (
        <>
          <div className="px-3 py-2 border-t border-b border-gray-700/50">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Modified JSON</span>
          </div>
          <textarea
            value={diffInput}
            onChange={(e) => setDiffInput(e.target.value)}
            placeholder="Paste modified JSON here..."
            className="flex-1 bg-transparent resize-none p-4 font-mono text-sm outline-none placeholder:text-gray-500"
            spellCheck={false}
          />
        </>
      )}
    </div>
  );
}
