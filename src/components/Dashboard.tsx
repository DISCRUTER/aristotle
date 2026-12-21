import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  PlayCircle,
  RotateCcw,
  Target,
} from 'lucide-react';
import { getProblemsForTopic, getRoadmapById, getTopicById, problems, roadmaps } from '../data';
import { isReviewDue } from '../state/useStore';
import type { AppRoute, ProblemProgress, RoadmapTrackId } from '../types/dsa';

interface DashboardProps {
  activeTrack: RoadmapTrackId;
  onChangeTrack: (track: RoadmapTrackId) => void;
  problemProgress: Record<string, ProblemProgress>;
  bookmarkedTopicIds: string[];
  lastVisitedTopicId: string | null;
  onNavigate: (route: AppRoute) => void;
  onSetProblemStatus: (problemId: string, status: 'unseen' | 'solved_hints' | 'mastered') => void;
}

export function Dashboard({
  activeTrack,
  onChangeTrack,
  problemProgress,
  bookmarkedTopicIds,
  lastVisitedTopicId,
  onNavigate,
  onSetProblemStatus,
}: DashboardProps) {
  const roadmap = getRoadmapById(activeTrack);

  // Overall stats across roadmap topics
  const roadmapProblems = roadmap.steps.flatMap((step) => getProblemsForTopic(step.topicId));
  const uniqueRoadmapProblems = Array.from(new Map(roadmapProblems.map((p) => [p.id, p])).values());
  const masteredCount = uniqueRoadmapProblems.filter(
    (p) => problemProgress[p.id]?.status === 'mastered',
  ).length;
  const solvedCount = uniqueRoadmapProblems.filter((p) => {
    const s = problemProgress[p.id]?.status;
    return s === 'mastered' || s === 'solved_hints';
  }).length;
  const totalRoadmapProblems = uniqueRoadmapProblems.length;
  const overallPct =
    totalRoadmapProblems === 0 ? 0 : Math.round((masteredCount / totalRoadmapProblems) * 100);

  // Spaced-repetition Review Due queue
  const reviewDueProblems = problems.filter((p) => isReviewDue(problemProgress[p.id]));

  // Next Up quick-resume logic: first roadmap topic with incomplete problems, or last visited
  const nextStep =
    roadmap.steps.find((step) => {
      const tp = getProblemsForTopic(step.topicId);
      return tp.some((p) => problemProgress[p.id]?.status !== 'mastered');
    }) ?? roadmap.steps[0];
  const nextTopicId = lastVisitedTopicId && getTopicById(lastVisitedTopicId)
    ? lastVisitedTopicId
    : nextStep.topicId;
  const nextTopic = getTopicById(nextTopicId);

  return (
    <div className="space-y-8">
      {/* Hero Header + Quick Resume */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 md:flex-row md:items-center dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            <Target className="h-3 w-3" />
            {roadmap.subtitle}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            DSA Learning & Revision Hub
          </h1>
          <p className="max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
            {roadmap.description}
          </p>
        </div>

        <button
          onClick={() => onNavigate({ page: 'topic', topicId: nextTopicId })}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          <PlayCircle className="h-4 w-4" />
          <span>Next Up: {nextTopic?.title ?? 'Start'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Track Switcher */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {roadmaps.map((track) => {
          const isActive = track.id === activeTrack;
          return (
            <button
              key={track.id}
              onClick={() => onChangeTrack(track.id)}
              className={`rounded-xl border p-4 text-left transition ${
                isActive
                  ? 'border-emerald-500/60 bg-emerald-500/5 ring-1 ring-emerald-500/30 dark:bg-emerald-500/10'
                  : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {track.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {isActive ? 'Active' : 'Switch'}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{track.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* KPI Row + Overall Progress */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Track Mastery</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {overallPct}%
            </span>
            <span className="font-mono text-xs text-zinc-500">
              {masteredCount}/{totalRoadmapProblems} mastered
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Attempted</span>
            <Flame className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {solvedCount}
            </span>
            <span className="text-xs text-zinc-500">
              solved (with hints or mastered)
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Review Due Queue</span>
            <RotateCcw className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {reviewDueProblems.length}
            </span>
            <span className="text-xs text-zinc-500">
              problems ready for re-attempt
            </span>
          </div>
        </div>
      </div>

      {/* Review Due Queue */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              <Clock className="h-4 w-4 text-amber-500" />
              Spaced-Repetition Review Due
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Problems marked <span className="font-medium text-amber-600 dark:text-amber-400">Solved (with hints)</span> or due for retention review appear here.
            </p>
          </div>
        </div>

        {reviewDueProblems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            You&apos;re all caught up! Open any topic and mark problems as{' '}
            <span className="font-medium text-amber-600 dark:text-amber-400">
              Solved (with hints)
            </span>{' '}
            to queue them for spaced repetition.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {reviewDueProblems.map((prob) => {
              const topic = getTopicById(prob.topicId);
              return (
                <div
                  key={prob.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-zinc-400">
                        #{prob.leetcodeNumber}
                      </span>
                      <a
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 truncate text-sm font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                      >
                        {prob.title}
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                      </a>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                      <button
                        onClick={() => onNavigate({ page: 'topic', topicId: prob.topicId })}
                        className="hover:underline"
                      >
                        {topic?.title}
                      </button>
                      <span>•</span>
                      <span>{prob.pattern}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSetProblemStatus(prob.id, 'mastered')}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      Mark Mastered
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Ordered Roadmap Progress */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {roadmap.name} Roadmap
          </h2>
          <button
            onClick={() => onNavigate({ page: 'library' })}
            className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Browse all topics →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {roadmap.steps.map((step, idx) => {
            const topic = getTopicById(step.topicId);
            const topicProbs = getProblemsForTopic(step.topicId);
            const done = topicProbs.filter(
              (p) => problemProgress[p.id]?.status === 'mastered',
            ).length;
            const pct = topicProbs.length === 0 ? 0 : Math.round((done / topicProbs.length) * 100);
            const isBookmarked = bookmarkedTopicIds.includes(step.topicId);

            return (
              <button
                key={step.topicId}
                onClick={() => onNavigate({ page: 'topic', topicId: step.topicId })}
                className="group flex flex-col rounded-xl border border-zinc-200 bg-white p-4 text-left transition hover:border-emerald-500/50 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-emerald-500/40"
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-100 font-mono text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 group-hover:text-emerald-600 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                        {step.title}
                        {isBookmarked && (
                          <Bookmark className="h-3 w-3 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">{step.focus}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {topic?.complete && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                        Full
                      </span>
                    )}
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      {step.priority}
                    </span>
                  </div>
                </div>

                <div className="mt-4 w-full">
                  <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-zinc-500">
                    <span>
                      {topicProbs.length > 0
                        ? `${done}/${topicProbs.length} mastered`
                        : 'Scaffolded'}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
