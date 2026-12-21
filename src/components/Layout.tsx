import { Menu, Moon, Search, Settings, Sun } from 'lucide-react';
import { Sidebar } from './Sidebar';
import type { AppRoute, RoadmapTrackId } from '../types/dsa';

interface LayoutProps {
  children: React.ReactNode;
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  activeTrack: RoadmapTrackId;
  bookmarkedTopicIds: string[];
  reviewDueCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Layout({
  children,
  route,
  onNavigate,
  activeTrack,
  bookmarkedTopicIds,
  reviewDueCount,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenSettings,
  mobileOpen,
  setMobileOpen,
}: LayoutProps) {
  return (
    <div className="flex min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Sidebar
        route={route}
        onNavigate={onNavigate}
        activeTrack={activeTrack}
        bookmarkedTopicIds={bookmarkedTopicIds}
        reviewDueCount={reviewDueCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md lg:px-6 dark:border-zinc-800/80 dark:bg-zinc-950/85">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-900"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={onOpenSearch}
              className="flex w-44 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-700 sm:w-72 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search topics, triggers, LC...</span>
              </span>
              <kbd className="hidden shrink-0 rounded border border-zinc-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleTheme}
              className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={onOpenSettings}
              className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title="Settings & Backup"
              aria-label="Open settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
