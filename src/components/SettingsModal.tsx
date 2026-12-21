import { useRef, useState } from 'react';
import { Check, Download, Moon, Sun, Trash2, Upload, X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onSetTheme: (theme: 'dark' | 'light') => void;
  onExportJson: () => string;
  onImportJson: (text: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
}

export function SettingsModal({
  open,
  onClose,
  theme,
  onSetTheme,
  onExportJson,
  onImportJson,
  onResetAll,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `aristotle-dsa-progress-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', msg: 'Progress exported to JSON file.' });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportJson(text);
      if (result.ok) {
        setFeedback({ type: 'ok', msg: 'Progress restored successfully!' });
      } else {
        setFeedback({ type: 'err', msg: result.error ?? 'Failed to import JSON.' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Could not read selected file.' });
    }
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Settings & Data Portability
          </h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Theme */}
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Appearance
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onSetTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  theme === 'dark'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" /> Dark Mode
              </button>
              <button
                onClick={() => onSetTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  theme === 'light'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700'
                    : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" /> Light Mode
              </button>
            </div>
          </div>

          {/* Export / Import */}
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Backup & Restore (localStorage)
            </div>
            <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
              Export all problem statuses, review dates, bookmarks, personal notes, and active track as JSON.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                onClick={handleExport}
                className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                <Download className="h-3.5 w-3.5" />
                Export Progress (JSON)
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Progress (JSON)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleFileSelected}
              />
            </div>

            {feedback && (
              <div
                className={`mt-2.5 flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                }`}
              >
                {feedback.type === 'ok' && <Check className="h-3.5 w-3.5 shrink-0" />}
                <span>{feedback.msg}</span>
              </div>
            )}
          </div>

          {/* Danger Zone */}
          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Reset all local progress
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2">
                <span className="text-xs text-rose-700 dark:text-rose-300">
                  Clear all saved data?
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="rounded px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                      setFeedback({ type: 'ok', msg: 'Local progress reset.' });
                    }}
                    className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
