import { Fragment, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
  StickyNote,
  Terminal,
  Zap,
} from 'lucide-react';
import { getProblemsForTopic, getTopicById } from '../data';
import { CodeBlock } from './CodeBlock';
import { PracticeTimer } from './PracticeTimer';
import { BinarySearchViz } from './visualizers/BinarySearchViz';
import { SlidingWindowViz } from './visualizers/SlidingWindowViz';
import { BfsDfsViz } from './visualizers/BfsDfsViz';
import type {
  AppRoute,
  Difficulty,
  ProblemProgress,
  ProblemStatus,
  StudyMode,
} from '../types/dsa';

interface TopicPageProps {
  topicId: string;
  studyMode: StudyMode;
  onChangeStudyMode: (mode: StudyMode) => void;
  bookmarkedTopicIds: string[];
  onToggleBookmark: (topicId: string) => void;
  problemProgress: Record<string, ProblemProgress>;
  onSetProblemStatus: (problemId: string, status: ProblemStatus) => void;
  onSetProblemNotes: (problemId: string, notes: string) => void;
  onVisited: (topicId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const DIFF_BADGE: Record<Difficulty, string> = {
  Easy: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  Hard: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
};

const STATUS_STYLES: Record<ProblemStatus, string> = {
  unseen: 'border-zinc-300 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400',
  solved_hints: 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  mastered: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};

export function TopicPage({
  topicId,
  studyMode,
  onChangeStudyMode,
  bookmarkedTopicIds,
  onToggleBookmark,
  problemProgress,
  onSetProblemStatus,
  onSetProblemNotes,
  onVisited,
  onNavigate,
}: TopicPageProps) {
  const topic = getTopicById(topicId);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (topic) onVisited(topic.id);
  }, [topic, onVisited]);

  if (!topic) {
    return (
      <div className="rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
        <p className="text-sm text-zinc-500">Topic not found.</p>
        <button
          onClick={() => onNavigate({ page: 'library' })}
          className="mt-3 text-xs font-medium text-emerald-500 hover:underline"
        >
          Back to Topic Library
        </button>
      </div>
    );
  }

  const topicProblems = getProblemsForTopic(topic.id);
  const isBookmarked = bookmarkedTopicIds.includes(topic.id);
  const masteredCount = topicProblems.filter(
    (p) => problemProgress[p.id]?.status === 'mastered',
  ).length;

  const isLearn = studyMode === 'learn';

  const groupedProblems: { difficulty: Difficulty; items: typeof topicProblems }[] = (
    ['Easy', 'Medium', 'Hard'] as Difficulty[]
  )
    .map((difficulty) => ({
      difficulty,
      items: topicProblems.filter((p) => p.difficulty === difficulty),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Mode Toggle Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => onNavigate({ page: 'library', category: topic.category })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {topic.category.replace('-', ' ')}
          </button>

          {/* Dual-Mode Toggle */}
          <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              onClick={() => onChangeStudyMode('learn')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isLearn
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Learn Mode
            </button>
            <button
              onClick={() => onChangeStudyMode('revision')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                !isLearn
                  ? 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Revision Mode
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                {topic.title}
              </h1>
              {!topic.complete && (
                <span className="rounded-full bg-zinc-200 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  Scaffold
                </span>
              )}
            </div>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
              {isLearn ? topic.shortDesc : topic.revisionSummary}
            </p>
          </div>

          <button
            onClick={() => onToggleBookmark(topic.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              isBookmarked
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-400' : ''}`} />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
      </div>

      {/* Learn Mode: Overview & Analogy */}
      {isLearn && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Core Intuition
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {topic.learn.overview}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <div className="mb-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  When to use
                </div>
                <ul className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                  {topic.learn.whenToUse.map((item, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="text-emerald-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-3">
                <div className="mb-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  When NOT to use
                </div>
                <ul className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                  {topic.learn.whenNotToUse.map((item, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="text-rose-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-sky-500/25 bg-sky-500/5 p-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                <Lightbulb className="h-3.5 w-3.5" />
                Mental Model
              </div>
              <h3 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {topic.learn.analogy.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                {topic.learn.analogy.text}
              </p>
            </div>
            <div className="mt-4 border-t border-sky-500/20 pt-3 font-mono text-[11px] text-sky-700 dark:text-sky-400">
              Est. study time: ~{topic.estimatedMinutes} min
            </div>
          </div>
        </section>
      )}

      {/* Pattern Recognition Trigger Guide (Always shown) */}
      <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
          <Zap className="h-3.5 w-3.5" />
          Pattern Recognition Trigger Guide — &quot;If the problem says X → Try Y&quot;
        </div>
        <div className={`grid grid-cols-1 gap-2.5 ${isLearn ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
          {topic.triggers.map((tr, i) => (
            <div
              key={i}
              className="rounded-lg border border-amber-500/20 bg-white/80 p-3 dark:bg-zinc-950/70"
            >
              <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                &ldquo;{tr.signal}&rdquo;
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                → {tr.tryApproach}
              </div>
              {tr.example && isLearn && (
                <div className="mt-1 text-[11px] text-zinc-500">e.g., {tr.example}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Complexity Table */}
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
            Time & Space Complexity
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 font-mono text-[11px] text-zinc-500 dark:bg-zinc-900/80 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-2 font-medium">Operation</th>
                <th className="px-4 py-2 font-medium">Best</th>
                <th className="px-4 py-2 font-medium">Average</th>
                <th className="px-4 py-2 font-medium">Worst</th>
                <th className="px-4 py-2 font-medium">Space</th>
                {isLearn && <th className="px-4 py-2 font-medium">Notes</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {topic.complexities.map((row, i) => (
                <tr key={i} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                  <td className="px-4 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">
                    {row.operation}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-emerald-600 dark:text-emerald-400">
                    {row.best}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-sky-600 dark:text-sky-400">
                    {row.average}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-amber-600 dark:text-amber-400">
                    {row.worst}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-purple-600 dark:text-purple-400">
                    {row.space}
                  </td>
                  {isLearn && (
                    <td className="px-4 py-2.5 text-zinc-500 dark:text-zinc-400">{row.note}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Dry-Run Visualizer (Learn Mode only or expandable) */}
      {isLearn && topic.visualizer === 'binary-search' && <BinarySearchViz />}
      {isLearn && topic.visualizer === 'sliding-window' && <SlidingWindowViz />}
      {isLearn && topic.visualizer === 'bfs-dfs' && <BfsDfsViz />}

      {/* Python Implementation + Python Gotchas Callout */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Python 3 Templates
          </h2>
          {topic.templates.map((tpl, i) => (
            <CodeBlock
              key={i}
              title={tpl.title}
              description={tpl.description}
              code={tpl.code}
              compact={!isLearn}
            />
          ))}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
              <Terminal className="h-3.5 w-3.5" />
              Python Gotchas
            </div>
            <div className="space-y-3">
              {topic.pythonGotchas.map((g, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-indigo-500/15 bg-white/80 p-2.5 dark:bg-zinc-950/70"
                >
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {g.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {g.detail}
                  </p>
                  {g.snippet && (
                    <code className="mt-1.5 block overflow-x-auto rounded bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                      {g.snippet}
                    </code>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Common Pitfalls */}
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              Pitfalls & Edge Cases
            </div>
            <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
              {topic.pitfalls.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 text-rose-500">□</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      {/* Curated LeetCode Practice Table + Timer */}
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 p-4 sm:flex-row sm:items-center dark:border-zinc-800">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Curated Practice Table
              {topicProblems.length > 0 && (
                <span className="font-mono text-xs font-normal text-zinc-500">
                  ({masteredCount}/{topicProblems.length} mastered)
                </span>
              )}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Select <span className="font-medium text-amber-600 dark:text-amber-400">Solved (with hints)</span> to automatically schedule spaced-repetition review.
            </p>
          </div>
          <PracticeTimer />
        </div>

        {topicProblems.length === 0 ? (
          <div className="p-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No problems added for this scaffolded topic yet. Add entries in{' '}
            <code className="font-mono text-xs">/data/problems.json</code>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 font-mono text-[11px] text-zinc-500 dark:bg-zinc-900/80 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Problem</th>
                  <th className="px-4 py-2.5 font-medium">Pattern</th>
                  <th className="px-4 py-2.5 font-medium">Complexity</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 text-right font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {groupedProblems.map((group) => (
                  <Fragment key={group.difficulty}>
                    <tr className="bg-zinc-100/70 dark:bg-zinc-900/50">
                      <td colSpan={5} className="px-4 py-1.5">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${DIFF_BADGE[group.difficulty]}`}
                        >
                          {group.difficulty} ({group.items.length})
                        </span>
                      </td>
                    </tr>
                    {group.items.map((prob) => {
                      const prog = problemProgress[prob.id];
                      const status: ProblemStatus = prog?.status ?? 'unseen';
                      const noteOpen = Boolean(expandedNotes[prob.id]);
                      const hintOpen = Boolean(expandedHints[prob.id]);
                      const hasNote = Boolean(prog?.notes?.trim());

                      return (
                        <Fragment key={prob.id}>
                          <tr className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] text-zinc-400">
                                  #{prob.leetcodeNumber}
                                </span>
                                <a
                                  href={prob.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                                >
                                  {prob.title}
                                  <ExternalLink className="h-3 w-3 opacity-60" />
                                </a>
                                {prob.blind75 && (
                                  <span className="rounded bg-purple-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-purple-700 dark:text-purple-300">
                                    B75
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() =>
                                  setExpandedHints((prev) => ({
                                    ...prev,
                                    [prob.id]: !prev[prob.id],
                                  }))
                                }
                                className="mt-1 text-[11px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                              >
                                {hintOpen ? 'Hide hint' : 'Show hint'}
                              </button>
                              {hintOpen && (
                                <p className="mt-1 max-w-md rounded bg-zinc-100 px-2 py-1 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                  {prob.hint}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                              {prob.pattern}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-zinc-500">
                              <div>{prob.timeComplexity}</div>
                              <div className="opacity-70">{prob.spaceComplexity}</div>
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={status}
                                onChange={(e) =>
                                  onSetProblemStatus(prob.id, e.target.value as ProblemStatus)
                                }
                                className={`rounded-lg border px-2 py-1 text-[11px] font-medium focus:outline-none ${STATUS_STYLES[status]}`}
                              >
                                <option value="unseen">Unseen</option>
                                <option value="solved_hints">Solved (with hints)</option>
                                <option value="mastered">Mastered</option>
                              </select>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() =>
                                  setExpandedNotes((prev) => ({
                                    ...prev,
                                    [prob.id]: !prev[prob.id],
                                  }))
                                }
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition ${
                                  hasNote
                                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                                    : 'border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                                }`}
                              >
                                <StickyNote className="h-3 w-3" />
                                {hasNote ? 'Edit' : 'Note'}
                                {noteOpen ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>
                            </td>
                          </tr>
                          {noteOpen && (
                            <tr className="bg-zinc-50/80 dark:bg-zinc-950/60">
                              <td colSpan={5} className="px-4 py-3">
                                <textarea
                                  rows={3}
                                  value={prog?.notes ?? ''}
                                  onChange={(e) => onSetProblemNotes(prob.id, e.target.value)}
                                  placeholder="Write your approach, edge cases, or mistakes to avoid next time..."
                                  className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                                />
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
