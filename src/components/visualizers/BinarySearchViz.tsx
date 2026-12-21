import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface Step {
  lo: number;
  hi: number;
  mid: number | null;
  message: string;
  found?: boolean;
}

const DEFAULT_ARR = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91];

function buildSteps(arr: number[], target: number): Step[] {
  const steps: Step[] = [
    { lo: 0, hi: arr.length - 1, mid: null, message: `Start with search range [0, ${arr.length - 1}] looking for ${target}.` },
  ];
  let lo = 0;
  let hi = arr.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] === target) {
      steps.push({ lo, hi, mid, found: true, message: `mid = ${mid} → arr[${mid}] = ${arr[mid]} == ${target}. Found!` });
      return steps;
    }
    if (arr[mid] < target) {
      steps.push({
        lo,
        hi,
        mid,
        message: `mid = ${mid} → arr[${mid}] = ${arr[mid]} < ${target}. Discard left half → lo = ${mid + 1}.`,
      });
      lo = mid + 1;
    } else {
      steps.push({
        lo,
        hi,
        mid,
        message: `mid = ${mid} → arr[${mid}] = ${arr[mid]} > ${target}. Discard right half → hi = ${mid - 1}.`,
      });
      hi = mid - 1;
    }
  }
  steps.push({ lo, hi, mid: null, message: `lo (${lo}) > hi (${hi}) — target ${target} is not in the array (return -1).` });
  return steps;
}

export function BinarySearchViz() {
  const [target, setTarget] = useState(38);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildSteps(DEFAULT_ARR, target), [target]);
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
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing, steps.length]);

  const handleTargetChange = (val: number) => {
    setPlaying(false);
    setTarget(val);
    setStepIdx(0);
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Interactive Dry-Run: Binary Search
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Step through <code className="font-mono">[lo, hi]</code> halving on a sorted array.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-zinc-500">Target:</span>
          <select
            value={target}
            onChange={(e) => handleTargetChange(Number(e.target.value))}
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {[2, 12, 38, 72, 91, 40].map((v) => (
              <option key={v} value={v}>
                {v}{v === 40 ? ' (missing)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Array Visualization */}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {DEFAULT_ARR.map((val, idx) => {
          const inRange = idx >= current.lo && idx <= current.hi;
          const isMid = current.mid === idx;
          const isFound = isMid && current.found;

          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="h-4 font-mono text-[10px] font-semibold">
                {isMid && (
                  <span className={isFound ? 'text-emerald-500' : 'text-sky-500'}>mid</span>
                )}
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-sm font-semibold transition-all duration-300 ${
                  isFound
                    ? 'scale-105 border-emerald-500 bg-emerald-500/20 text-emerald-700 ring-2 ring-emerald-500/40 dark:text-emerald-300'
                    : isMid
                      ? 'border-sky-500 bg-sky-500/20 text-sky-700 ring-2 ring-sky-500/30 dark:text-sky-300'
                      : inRange
                        ? 'border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100'
                        : 'border-zinc-200 bg-zinc-100/50 text-zinc-300 dark:border-zinc-800/50 dark:bg-zinc-900/30 dark:text-zinc-600'
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[10px] text-zinc-400">{idx}</span>
              <div className="flex h-4 gap-1 font-mono text-[10px] font-bold">
                {idx === current.lo && <span className="text-amber-500">lo</span>}
                {idx === current.hi && <span className="text-rose-500">hi</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Explanation + Controls */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950">
        <p className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{current.message}</p>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}
            disabled={stepIdx === 0}
            className="rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Step back"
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
            title="Step forward"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => { setPlaying(false); setStepIdx(0); }}
            className="rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Reset"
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
