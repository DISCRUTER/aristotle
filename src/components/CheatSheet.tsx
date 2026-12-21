import { useMemo, useState } from 'react';
import { Search, Zap } from 'lucide-react';
import { topics } from '../data';
import type { AppRoute } from '../types/dsa';

interface CheatSheetProps {
  onNavigate: (route: AppRoute) => void;
}

const BIG_O_ROWS = [
  { notation: 'O(1)', name: 'Constant', n10: '1', n100: '1', n1000: '1', example: 'Hash map lookup, array index access', rating: 'Excellent' },
  { notation: 'O(log n)', name: 'Logarithmic', n10: '3', n100: '7', n1000: '10', example: 'Binary search, BST search (balanced)', rating: 'Excellent' },
  { notation: 'O(n)', name: 'Linear', n10: '10', n100: '100', n1000: '1,000', example: 'Two pointers, sliding window, BFS/DFS', rating: 'Good' },
  { notation: 'O(n log n)', name: 'Linearithmic', n10: '33', n100: '664', n1000: '9,966', example: 'Merge sort, Timsort, heap sort', rating: 'Fair' },
  { notation: 'O(n²)', name: 'Quadratic', n10: '100', n100: '10,000', n1000: '1,000,000', example: 'Nested loops, naive pair checks', rating: 'Poor' },
  { notation: 'O(2ⁿ)', name: 'Exponential', n10: '1,024', n100: '1.27e30', n1000: '∞', example: 'Subsets backtracking, naive Fibonacci', rating: 'Horrible' },
  { notation: 'O(n!)', name: 'Factorial', n10: '3.6M', n100: '∞', n1000: '∞', example: 'All permutations, TSP brute force', rating: 'Horrible' },
];

const RATING_BADGE: Record<string, string> = {
  Excellent: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  Good: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
  Fair: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  Poor: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
  Horrible: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
};

const CURVES = [
  { label: 'O(1)', color: '#10b981', fn: () => 2 },
  { label: 'O(log n)', color: '#06b6d4', fn: (x: number) => Math.log2(x + 1) * 8 },
  { label: 'O(n)', color: '#3b82f6', fn: (x: number) => x * 2.2 },
  { label: 'O(n log n)', color: '#f59e0b', fn: (x: number) => x * Math.log2(x + 1) * 0.9 },
  { label: 'O(n²)', color: '#ef4444', fn: (x: number) => (x * x) * 0.12 },
  { label: 'O(2ⁿ)', color: '#a855f7', fn: (x: number) => Math.pow(1.22, x) * 2 },
];

export function CheatSheet({ onNavigate }: CheatSheetProps) {
  const [filter, setFilter] = useState('');

  const allTriggers = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return topics.flatMap((t) =>
      t.triggers
        .filter((tr) => {
          if (!q) return true;
          return (
            tr.signal.toLowerCase().includes(q) ||
            tr.tryApproach.toLowerCase().includes(q) ||
            t.title.toLowerCase().includes(q) ||
            (tr.example?.toLowerCase().includes(q) ?? false)
          );
        })
        .map((tr) => ({ ...tr, topicId: t.id, topicTitle: t.title })),
    );
  }, [filter]);

  // SVG chart coordinates
  const W = 560;
  const H = 220;
  const PAD_L = 42;
  const PAD_B = 28;
  const plotW = W - PAD_L - 16;
  const plotH = H - PAD_B - 16;
  const maxX = 40;
  const maxY = 100;

  const makePath = (fn: (x: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const yVal = Math.min(maxY, fn(i));
      const px = PAD_L + (i / maxX) * plotW;
      const py = 16 + plotH - (yVal / maxY) * plotH;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Complexity & Trigger Cheat Sheet
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          One-glance Big O growth rates and master &ldquo;Signal Words → Pattern&rdquo; lookup for rapid interview revision.
        </p>
      </div>

      {/* Growth Rate Chart */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Big O Growth-Rate Comparison
          </h2>
          <div className="flex flex-wrap gap-3 font-mono text-[11px]">
            {CURVES.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                {c.label}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-2xl">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = 16 + plotH * (1 - t);
              return (
                <line
                  key={t}
                  x1={PAD_L}
                  y1={y}
                  x2={W - 16}
                  y2={y}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeDasharray="3 3"
                />
              );
            })}
            {/* Axes */}
            <line x1={PAD_L} y1={16} x2={PAD_L} y2={16 + plotH} className="stroke-zinc-400 dark:stroke-zinc-600" />
            <line x1={PAD_L} y1={16 + plotH} x2={W - 16} y2={16 + plotH} className="stroke-zinc-400 dark:stroke-zinc-600" />
            <text x={PAD_L + plotW / 2} y={H - 6} textAnchor="middle" className="fill-zinc-500 font-mono text-[10px]">
              Input Size (n) →
            </text>
            <text x={14} y={16 + plotH / 2} textAnchor="middle" transform={`rotate(-90 14 ${16 + plotH / 2})`} className="fill-zinc-500 font-mono text-[10px]">
              Operations →
            </text>

            {CURVES.map((c) => (
              <path
                key={c.label}
                d={makePath(c.fn)}
                fill="none"
                stroke={c.color}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            ))}
          </svg>
        </div>
      </section>

      {/* Big O Reference Table */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Big O Reference Table
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 font-mono text-[11px] text-zinc-500 dark:bg-zinc-900/80 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-2.5 font-medium">Big O</th>
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">n = 10</th>
                <th className="px-4 py-2.5 font-medium">n = 100</th>
                <th className="px-4 py-2.5 font-medium">n = 1,000</th>
                <th className="px-4 py-2.5 font-medium">Rating</th>
                <th className="px-4 py-2.5 font-medium">Common Examples</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {BIG_O_ROWS.map((row) => (
                <tr key={row.notation} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                  <td className="px-4 py-2.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {row.notation}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">{row.name}</td>
                  <td className="px-4 py-2.5 font-mono text-zinc-500">{row.n10}</td>
                  <td className="px-4 py-2.5 font-mono text-zinc-500">{row.n100}</td>
                  <td className="px-4 py-2.5 font-mono text-zinc-500">{row.n1000}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${RATING_BADGE[row.rating]}`}>
                      {row.rating}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-500 dark:text-zinc-400">{row.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Master Signal Words -> Pattern Lookup */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 p-4 sm:flex-row sm:items-center dark:border-zinc-800">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Zap className="h-4 w-4 text-amber-500" />
            Master Signal Words → Pattern Lookup ({allTriggers.length})
          </h2>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter signal or pattern..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pr-3 pl-8 text-xs focus:border-emerald-500 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 font-mono text-[11px] text-zinc-500 dark:bg-zinc-900/80 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-2.5 font-medium">If problem says...</th>
                <th className="px-4 py-2.5 font-medium">Try Pattern / Approach</th>
                <th className="px-4 py-2.5 font-medium">Topic</th>
                <th className="px-4 py-2.5 font-medium">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {allTriggers.map((tr, i) => (
                <tr key={i} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                  <td className="px-4 py-2.5 font-medium text-zinc-800 dark:text-zinc-200">
                    &ldquo;{tr.signal}&rdquo;
                  </td>
                  <td className="px-4 py-2.5 font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    → {tr.tryApproach}
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => onNavigate({ page: 'topic', topicId: tr.topicId })}
                      className="text-sky-600 hover:underline dark:text-sky-400"
                    >
                      {tr.topicTitle}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-500">{tr.example ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
