import type { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickPlay: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'map', label: 'World Map' },
  { id: 'profile', label: 'Profile' },
  { id: 'codex', label: 'Codex' },
  { id: 'rankings', label: 'Rankings' },
];

export function Header({ activeView, onNavigate, onQuickPlay }: HeaderProps) {
  const isNavActive = (id: AppView) => {
    if (id === 'map' && (activeView === 'map' || activeView === 'playing' || activeView === 'outcome' || activeView === 'ending')) {
      return true;
    }
    return activeView === id;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#2F3870]/80 bg-[#0B1026]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-lg font-semibold tracking-tight text-[#F5C451] transition-opacity hover:opacity-90 sm:text-xl"
        >
          Gemini Word Challenge
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                  active
                    ? 'border-[#F5C451] text-[#F5C451]'
                    : 'border-transparent text-[#B2B5D6] hover:text-[#F1F0FA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA */}
        <button
          type="button"
          onClick={onQuickPlay}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#F5C451] px-4 py-2 text-sm font-semibold text-[#1A1300] transition-colors hover:bg-[#FBD46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C451]"
        >
          Play Quest
        </button>
      </div>

      {/* Compact mobile nav row */}
      <nav
        aria-label="Mobile"
        className="flex items-center justify-around border-t border-[#2F3870]/60 px-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#F5C451] text-[#F5C451]'
                  : 'border-transparent text-[#B2B5D6] hover:text-[#F1F0FA]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
