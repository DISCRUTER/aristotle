import {
  Bookmark,
  BookOpen,
  Code2,
  Cpu,
  FileSpreadsheet,
  LayoutDashboard,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { getTopicById } from '../data';
import type { AppRoute, RoadmapTrackId, TopicCategory } from '../types/dsa';

interface SidebarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  activeTrack: RoadmapTrackId;
  bookmarkedTopicIds: string[];
  reviewDueCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORIES: { id: TopicCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'data-structures', label: 'Data Structures', icon: <Layers className="h-4 w-4" /> },
  { id: 'algorithms', label: 'Algorithms', icon: <Cpu className="h-4 w-4" /> },
  { id: 'patterns', label: 'Patterns', icon: <Sparkles className="h-4 w-4" /> },
];

export function Sidebar({
  route,
  onNavigate,
  activeTrack,
  bookmarkedTopicIds,
  reviewDueCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navTo = (next: AppRoute) => {
    onNavigate(next);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col bg-zinc-50 dark:bg-zinc-950">
      {/* Brand */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800/80">
        <button
          onClick={() => navTo({ page: 'dashboard' })}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Aristotle
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              DSA Hub
            </div>
          </div>
        </button>
        <button
          onClick={onCloseMobile}
          className="rounded-md p-1 text-zinc-500 hover:bg-zinc-200 lg:hidden dark:hover:bg-zinc-800"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Workspace
          </div>
          <button
            onClick={() => navTo({ page: 'dashboard' })}
            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition ${
              route.page === 'dashboard'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </span>
            {reviewDueCount > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                {reviewDueCount} due
              </span>
            )}
          </button>

          <button
            onClick={() => navTo({ page: 'library' })}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
              route.page === 'library' && !route.category
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-900'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Topic Library
          </button>

          <button
            onClick={() => navTo({ page: 'cheatsheet' })}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
              route.page === 'cheatsheet'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-900'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Cheat Sheet
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Categories
          </div>
          {CATEGORIES.map((cat) => {
            const active = route.page === 'library' && route.category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => navTo({ page: 'library', category: cat.id })}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition ${
                  active
                    ? 'bg-zinc-200 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Bookmarked Topics */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-2 pb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Bookmarks
            </span>
            <Bookmark className="h-3 w-3 text-zinc-400" />
          </div>
          {bookmarkedTopicIds.length === 0 ? (
            <p className="px-2.5 text-xs text-zinc-400 dark:text-zinc-600">
              Star topics to pin them here.
            </p>
          ) : (
            bookmarkedTopicIds.map((id) => {
              const topic = getTopicById(id);
              if (!topic) return null;
              const active = route.page === 'topic' && route.topicId === id;
              return (
                <button
                  key={id}
                  onClick={() => navTo({ page: 'topic', topicId: id })}
                  className={`flex w-full items-center justify-between truncate rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    active
                      ? 'bg-emerald-500/10 font-medium text-emerald-700 dark:text-emerald-400'
                      : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <span className="truncate">{topic.title}</span>
                  {topic.complete && (
                    <span className="ml-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </nav>

      {/* Active Track Indicator */}
      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800/80">
        <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Active Track
          </div>
          <div className="mt-0.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
            {activeTrack === 'learning' ? 'Learning (Beginner)' : 'Interview Sprint'}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-zinc-200 lg:block dark:border-zinc-800/80">
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 border-r border-zinc-200 shadow-2xl dark:border-zinc-800">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
