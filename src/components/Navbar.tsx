import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavPage } from '../types/cosmora';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  userDisplayName: string | null;
}

const NAV_ITEMS: Array<{ id: NavPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore Universe' },
  { id: 'missions', label: 'Missions' },
  { id: 'tracking', label: 'Tracking' },
  { id: 'ai', label: 'AI Assistant' },
  { id: 'news', label: 'Space News' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, userDisplayName }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: NavPage) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 px-5 lg:px-8 flex items-center justify-between gap-8 border-b border-slate-700/35 bg-[#050914]/92">
      {/* Zone 1: Single-line brand wordmark */}
      <button
        type="button"
        onClick={() => handleNav('home')}
        className="font-display text-lg lg:text-xl font-bold tracking-[0.12em] text-white whitespace-nowrap shrink-0 hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
      >
        COSMORA
      </button>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
        {NAV_ITEMS.map((item) => {
          const active =
            currentPage === item.id ||
            (item.id === 'missions' && currentPage === 'mission-control');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors focus-visible:outline-none ${
                active
                  ? 'text-cyan-300 border-cyan-400'
                  : 'text-slate-300 border-transparent hover:text-white hover:border-slate-500'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action / profile */}
      <div className="hidden lg:flex items-center shrink-0">
        <button
          type="button"
          onClick={() => handleNav('profile')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            currentPage === 'profile'
              ? 'bg-cyan-400 text-slate-950'
              : 'bg-slate-800/90 text-slate-100 border border-slate-600/50 hover:border-cyan-400/60 hover:text-cyan-200'
          }`}
        >
          {userDisplayName ? 'My Profile' : 'Sign In'}
        </button>
      </div>

      {/* Mobile menu toggle */}
      <button
        type="button"
        aria-label="Toggle navigation menu"
        onClick={() => setMobileOpen((v) => !v)}
        className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-slate-800/80"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed top-16 inset-x-0 z-50 bg-[#050914] border-b border-slate-700/50 px-5 py-4 flex flex-col gap-2">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-cyan-300 hover:bg-slate-800/60"
          >
            {userDisplayName ? `My Profile (${userDisplayName})` : 'My Profile & Sign In'}
          </button>
        </div>
      )}
    </header>
  );
};
