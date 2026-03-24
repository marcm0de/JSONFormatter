'use client';
import { useStore } from '@/store/useStore';
import Header from '@/components/Header';
import InputPanel from '@/components/InputPanel';
import OutputPanel from '@/components/OutputPanel';

export default function Home() {
  const { theme } = useStore();

  return (
    <div className={`${theme === 'dark' ? 'dark bg-gray-900 text-gray-100' : 'bg-white text-gray-900'} h-screen flex flex-col`}>
      <Header />
      <main className="flex-1 flex overflow-hidden">
        <div className={`w-1/2 border-r ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200'} overflow-hidden`}>
          <InputPanel />
        </div>
        <div className="w-1/2 overflow-hidden">
          <OutputPanel />
        </div>
      </main>
    </div>
  );
}
