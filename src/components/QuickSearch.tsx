import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, Search, X, Zap } from 'lucide-react';
import { problems, topics } from '../data';
import type { AppRoute } from '../types/dsa';

interface QuickSearchProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

interface SearchResult {
  id: string;
  kind: 'Topic' | 'Trigger' | 'Complexity' | 'Problem';
  title: string;
  subtitle: string;
  route: AppRoute;
  badge?: string;
}

export function QuickSearch({ open, onClose, onNavigate }: QuickSearchProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const index: SearchResult[] = useMemo(() => {
    const list: SearchResult[] = [];
    for (const t of topics) {
      list.push({
        id: `topic-${t.id}`,
        kind: 'Topic',
        title: t.title,
        subtitle: t.shortDesc,
        route: { page: 'topic', topicId: t.id },
        badge: t.category.replace('-', ' '),
      });
      for (let i = 0; i < t.triggers.length; i++) {
        const tr = t.triggers[i];
        list.push({
          id: `trig-${t.id}-${i}`,
          kind: 'Trigger',
          title: tr.signal,
          subtitle: `→ ${tr.tryApproach} (${t.title})`,
          route: { page: 'topic', topicId: t.id },
        });
      }
      for (let i = 0; i < t.complexities.length; i++) {
        const c = t.complexities[i];
        list.push({
          id: `comp-${t.id}-${i}`,
          kind: 'Complexity',
          title: `${c.operation} — ${c.average}`,
          subtitle: `Worst ${c.worst}, Space ${c.space} (${t.title})`,
          route: { page: 'topic', topicId: t.id },
        });
      }
    }
    for (const p of problems) {
      list.push({
        id: `prob-${p.id}`,
        kind: 'Problem',
        title: `#${p.leetcodeNumber} ${p.title}`,
        subtitle: `${p.difficulty} • ${p.pattern} • ${p.timeComplexity}`,
        route: { page: 'topic', topicId: p.topicId },
        badge: p.difficulty,
      });
    }
    return list;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return index.filter((item) => item.kind === 'Topic').slice(0, 10);
    }
    return index
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge?.toLowerCase().includes(q) ?? false),
      )
      .slice(0, 20);
  }, [index, query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIdx]) {
        onNavigate(results[activeIdx].route);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIdx, onNavigate, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Jump to topic, trigger phrase, O(...) complexity, or LC problem..."
            className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
          <button
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="p-6 text-center text-xs text-zinc-500">
              No results matching &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item, idx) => {
              const active = idx === activeIdx;
              const Icon =
                item.kind === 'Trigger'
                  ? Zap
                  : item.kind === 'Problem'
                    ? Code2
                    : BookOpen;

              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    onNavigate(item.route);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 opacity-70" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </div>
                      <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                    {item.kind}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-2 font-mono text-[10px] text-zinc-400 dark:border-zinc-800">
          <span>↑↓ navigate • ↵ open • esc close</span>
          <span>{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
