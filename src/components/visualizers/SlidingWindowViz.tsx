import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface WindowStep {
  left: number;
  right: number;
  seen: string[];
  best: number;
  bestRange: [number, number];
  message: string;
  shrinking?: boolean;
}

const SAMPLE_STR = 'abcabcbb';

function buildWindowSteps(s: string): WindowStep[] {
  const steps: WindowStep[] = [
    {
      left: 0,
      right: -1,
      seen: [],
      best: 0,
      bestRange: [0, -1],
      message: `Find longest substring without repeating chars in "${s}".`,
    },
  ];

  const seen = new Set<string>();
  let left = 0;
  let best = 0;
  let bestRange: [number, number] = [0, -1];

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    while (seen.has(ch)) {
      const removed = s[left];
      seen.delete(removed);
      steps.push({
        left: left + 1,
        right,
        seen: Array.from(seen),
        best,
        bestRange,
        shrinking: true,
        message: `Duplicate '${ch}' at right=${right}! Shrink left: drop '${removed}', left → ${left + 1}.`,
      });
      left++;
    }
    seen.add(ch);
    const winLen = right - left + 1;
    if (winLen > best) {
      best = winLen;
      bestRange = [left, right];
    }
    steps.push({
      left,
      right,
      seen: Array.from(seen),
      best,
      bestRange,
      message: `Expand right=${right} ('${ch}'). Window "${s.slice(left, right + 1)}" (len ${winLen}), best = ${best}.`,
    });
  }
  return steps;
}

export function SlidingWindowViz() {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = useMemo(() => buildWindowSteps(SAMPLE_STR), []);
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
    }, 950);
    return () => window.clearInterval(id);
  }, [playing, steps.length]);

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Interactive Dry-Run: Sliding Window (LC 3)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Longest substring without repeating characters in <code className="font-mono">&quot;{SAMPLE_STR}&quot;</code>.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="rounded bg-white px-2 py-1 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950">
            seen: <span className="text-sky-600 dark:text-sky-400">{`{${current.seen.join(', ')}}`}</span>
          </span>
          <span className="rounded bg-emerald-500/15 px-2 py-1 font-semibold text-emerald-700 dark:text-emerald-400">
            best: {current.best}
          </span>
        </div>
      </div>

      {/* String Window */}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {SAMPLE_STR.split('').map((ch, idx) => {
          const inWindow = current.right >= current.left && idx >= current.left && idx <= current.right;
          const isLeft = current.right >= 0 && idx === current.left;
          const isRight = idx === current.right;

          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="h-4 font-mono text-[10px] font-bold">
                {isRight && <span className="text-sky-500">R</span>}
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-base font-semibold transition-all duration-200 ${
                  inWindow
                    ? current.shrinking
                      ? 'border-amber-500 bg-amber-500/20 text-amber-800 dark:text-amber-300'
                      : 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : 'border-zinc-200 bg-white text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-600'
                }`}
              >
                {ch}
              </div>
              <span className="font-mono text-[10px] text-zinc-400">{idx}</span>
              <div className="h-4 font-mono text-[10px] font-bold">
                {isLeft && <span className="text-amber-500">L</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950">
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
