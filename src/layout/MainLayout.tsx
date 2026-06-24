import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from '../components/CommandPalette';

export const MainLayout: React.FC = () => {
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--background)]">
      <Sidebar />

      <div className="flex flex-col flex-1 w-full">
        <Topbar onSearchClick={() => setIsCommandOpen(true)} />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth relative">
          <Outlet />
        </main>
      </div>
      
      <CommandPalette open={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </div>
  );
};
