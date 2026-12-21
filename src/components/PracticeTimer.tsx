import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

export function PracticeTimer() {
  const [presetMinutes, setPresetMinutes] = useState<25 | 45>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const selectPreset = (mins: 25 | 45) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const reset = () => {
    setRunning(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const isDone = secondsLeft === 0;
  const isLow = secondsLeft > 0 && secondsLeft <= 300;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900">
      <Timer
        className={`h-4 w-4 ${
          isDone
            ? 'text-rose-500'
            : isLow
              ? 'text-amber-500'
              : running
                ? 'text-emerald-500'
                : 'text-zinc-500 dark:text-zinc-400'
        }`}
      />
      <span
        className={`font-mono text-sm font-semibold tabular-nums ${
          isDone
            ? 'text-rose-500'
            : isLow
              ? 'text-amber-500'
              : 'text-zinc-900 dark:text-zinc-100'
        }`}
      >
        {mm}:{ss}
      </span>

      <div className="flex items-center rounded-md border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-950">
        {([25, 45] as const).map((m) => (
          <button
            key={m}
            onClick={() => selectPreset(m)}
            className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium transition ${
              presetMinutes === m
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {m}m
          </button>
        ))}
      </div>

      <button
        onClick={() => {
          if (secondsLeft === 0) setSecondsLeft(presetMinutes * 60);
          setRunning((r) => !r);
        }}
        className="rounded-md p-1 text-zinc-600 transition hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
        title={running ? 'Pause timer' : 'Start timer'}
      >
        {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>
      <button
        onClick={reset}
        className="rounded-md p-1 text-zinc-600 transition hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
        title="Reset timer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
