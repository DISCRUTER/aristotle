import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

type Mode = 'bfs' | 'dfs';

interface GridStep {
  current: [number, number] | null;
  visited: string[];
  frontier: string[];
  message: string;
}

const ROWS = 4;
const COLS = 5;
const WALLS = new Set(['1,1', '1,2', '2,3']);

function key(r: number, c: number) {
  return `${r},${c}`;
}

function buildSteps(mode: Mode): GridStep[] {
  const steps: GridStep[] = [];
  const visited = new Set<string>();
  const frontier: [number, number][] = [[0, 0]];
  if (mode === 'bfs') visited.add(key(0, 0));

  steps.push({
    current: null,
    visited: Array.from(visited),
    frontier: frontier.map(([r, c]) => key(r, c)),
    message: `Start ${mode.toUpperCase()} from (0,0) using a ${mode === 'bfs' ? 'FIFO deque' : 'LIFO stack'}.`,
  });

  while (frontier.length > 0) {
    const [r, c] = mode === 'bfs' ? frontier.shift()! : frontier.pop()!;
    const k = key(r, c);
    if (mode === 'dfs') {
      if (visited.has(k)) continue;
      visited.add(k);
    }

    const dirs: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      const nk = key(nr, nc);
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !WALLS.has(nk) && !visited.has(nk)) {
        if (mode === 'bfs') visited.add(nk);
        frontier.push([nr, nc]);
      }
    }

    steps.push({
      current: [r, c],
      visited: Array.from(visited),
      frontier: frontier.map(([fr, fc]) => `(${fr},${fc})`),
      message: `Visit (${r},${c}). ${mode === 'bfs' ? 'Queue' : 'Stack'} size: ${frontier.length}.`,
    });
  }

  return steps;
}

export function BfsDfsViz() {
  const [mode, setMode] = useState<Mode>('bfs');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildSteps(mode), [mode]);
  const current = steps[Math.min(stepIdx, steps.length - 1)];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 550);
    return () => window.clearInterval(id);
  }, [playing, steps.length]);

  const switchMode = (next: Mode) => {
    setPlaying(false);
    setMode(next);
    setStepIdx(0);
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Interactive Dry-Run: Grid BFS vs. DFS
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Compare wave-front BFS (queue) against deep-branch DFS (stack). Dark cells are walls.
          </p>
        </div>

        <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-950">
          {(['bfs', 'dfs'] as const).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`rounded-md px-3 py-1 font-mono text-xs font-semibold uppercase transition ${
                mode === m
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="mt-5 flex justify-center">
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: ROWS }).map((_, r) =>
            Array.from({ length: COLS }).map((__, c) => {
              const k = key(r, c);
              const isWall = WALLS.has(k);
              const isCurr = current.current?.[0] === r && current.current?.[1] === c;
              const isVisited = current.visited.includes(k);

              return (
                <div
                  key={k}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-[11px] font-medium transition-all duration-200 ${
                    isWall
                      ? 'border-zinc-800 bg-zinc-800 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800'
                      : isCurr
                        ? 'scale-105 border-sky-500 bg-sky-500/25 font-bold text-sky-700 ring-2 ring-sky-500/40 dark:text-sky-300'
                        : isVisited
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-zinc-200 bg-white text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-600'
                  }`}
                >
                  {isWall ? '■' : `${r},${c}`}
                </div>
              );
            }),
          )}
        </div>
      </div>

      {/* Frontier readout */}
      <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
          {mode === 'bfs' ? 'deque' : 'stack'}:
        </span>
        <span className="truncate">
          [{current.frontier.slice(0, 8).join(', ')}
          {current.frontier.length > 8 ? ', …' : ''}]
        </span>
      </div>

      {/* Controls */}
      <div className="mt-3 flex flex-col justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950">
        <p className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{current.message}</p>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}
            disabled={stepIdx === 0}
            className="rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }}
            disabled={stepIdx >= steps.length - 1}
            className="rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => { setPlaying(false); setStepIdx(0); }}
            className="rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <span className="ml-1 font-mono text-[11px] text-zinc-400">
            {stepIdx + 1}/{steps.length}
          </span>
        </div>
      </div>
    </div>
  );
}
