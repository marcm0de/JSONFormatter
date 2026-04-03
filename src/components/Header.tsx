'use client';
import { useStore, Tab } from '@/store/useStore';
import { Sun, Moon, Braces } from 'lucide-react';

const tabs: { id: Tab; label: string }[] = [
  { id: 'format', label: 'Format' },
  { id: 'tree', label: 'Tree' },
  { id: 'diff', label: 'Diff' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'csv', label: 'CSV' },
  { id: 'flatten', label: 'Flatten' },
  { id: 'yaml', label: 'YAML' },
];

export default function Header() {
  const { tab, setTab, theme, toggleTheme } = useStore();

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-gray-700/50">
      <div className="flex items-center gap-3">
        <Braces className="w-6 h-6 text-cyan-400" />
        <h1 className="text-lg font-bold tracking-tight">JSONFormatter</h1>
      </div>
      <nav className="flex items-center gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              tab === t.id
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <button
        onClick={toggleTheme}
        className="p-2 rounded-lg hover:bg-gray-700/50 transition-colors"
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </header>
  );
}
