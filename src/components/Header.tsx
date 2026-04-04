'use client';
import { useStore, Tab } from '@/store/useStore';
import { Sun, Moon, Braces, Code, GitCompare, FileText, Table, Layers, FileCode, TreePine } from 'lucide-react';
import { type LucideIcon } from 'lucide-react';

const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'format', label: 'Format', icon: Braces },
  { id: 'tree', label: 'Tree', icon: TreePine },
  { id: 'diff', label: 'Diff', icon: GitCompare },
  { id: 'typescript', label: 'TypeScript', icon: Code },
  { id: 'csv', label: 'CSV', icon: Table },
  { id: 'flatten', label: 'Flatten', icon: Layers },
  { id: 'yaml', label: 'YAML', icon: FileCode },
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
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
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
