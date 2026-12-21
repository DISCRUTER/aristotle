import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Cpu, Layers, Search, Sparkles } from 'lucide-react';
import { getProblemsForTopic, topics } from '../data';
import type { AppRoute, ProblemProgress, TopicCategory } from '../types/dsa';

interface TopicLibraryProps {
  initialCategory?: TopicCategory;
  bookmarkedTopicIds: string[];
  problemProgress: Record<string, ProblemProgress>;
  onToggleBookmark: (topicId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const TABS: { id: TopicCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'data-structures', label: 'Data Structures', icon: <Layers className="h-4 w-4" /> },
  { id: 'algorithms', label: 'Algorithms', icon: <Cpu className="h-4 w-4" /> },
  { id: 'patterns', label: 'Problem-Solving Patterns', icon: <Sparkles className="h-4 w-4" /> },
];

export function TopicLibrary({
  initialCategory,
  bookmarkedTopicIds,
  problemProgress,
  onToggleBookmark,
  onNavigate,
}: TopicLibraryProps) {
  const [activeTab, setActiveTab] = useState<TopicCategory>(initialCategory ?? 'data-structures');
  const [query, setQuery] = useState('');

  // Keep synced if sidebar switches category
  const effectiveTab = initialCategory ?? activeTab;

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((t) => {
      if (t.category !== effectiveTab) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        t.triggers.some((tr) => tr.signal.toLowerCase().includes(q))
      );
    });
  }, [effectiveTab, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Topic Library
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Browse core Data Structures, Algorithms, and Problem-Solving Patterns. Topics marked{' '}
          <span className="font-mono text-emerald-600 dark:text-emerald-400">Full</span> include
          complete Python templates, trigger guides, and curated LeetCode tables.
        </p>
      </div>

      {/* Category Tabs + Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {TABS.map((tab) => {
            const selected = effectiveTab === tab.id;
            const count = topics.filter((t) => t.category === tab.id).length;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  onNavigate({ page: 'library', category: tab.id });
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  selected
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] opacity-60">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:w-56 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Topic Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => {
          const isBookmarked = bookmarkedTopicIds.includes(topic.id);
          const probs = getProblemsForTopic(topic.id);
          const mastered = probs.filter(
            (p) => problemProgress[p.id]?.status === 'mastered',
          ).length;

          return (
            <div
              key={topic.id}
              className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-emerald-500/50 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-emerald-500/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => onNavigate({ page: 'topic', topicId: topic.id })}
                    className="text-left text-base font-semibold text-zinc-900 group-hover:text-emerald-600 dark:text-zinc-100 dark:group-hover:text-emerald-400"
                  >
                    {topic.title}
                  </button>
                  <button
                    onClick={() => onToggleBookmark(topic.id)}
                    className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-amber-500 dark:hover:bg-zinc-800"
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark topic'}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`}
                    />
                  </button>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {topic.shortDesc}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {topic.complete && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Full
                    </span>
                  )}
                  {topic.visualizer && (
                    <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-400">
                      Interactive Viz
                    </span>
                  )}
                  {topic.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                <span className="font-mono text-[11px] text-zinc-500">
                  {probs.length > 0 ? `${mastered}/${probs.length} LC mastered` : `~${topic.estimatedMinutes}m read`}
                </span>
                <button
                  onClick={() => onNavigate({ page: 'topic', topicId: topic.id })}
                  className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Open →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
