import { useCallback, useEffect, useState } from 'react';
import type {
  ProblemProgress,
  ProblemStatus,
  RoadmapTrackId,
  StudyMode,
  UserState,
} from '../types/dsa';

const STORAGE_KEY = 'aristotle_dsa_state_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_USER_STATE: UserState = {
  version: 1,
  activeTrack: 'learning',
  studyMode: 'learn',
  theme: 'dark',
  bookmarkedTopicIds: ['sliding-window', 'binary-search'],
  lastVisitedTopicId: 'hash-maps',
  problemProgress: {},
};

export function getEmptyProblemProgress(): ProblemProgress {
  return {
    status: 'unseen',
    lastUpdated: 0,
    nextReviewDue: null,
    reviewCount: 0,
    notes: '',
  };
}

function loadState(): UserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      ...DEFAULT_USER_STATE,
      ...parsed,
      bookmarkedTopicIds: Array.isArray(parsed.bookmarkedTopicIds)
        ? parsed.bookmarkedTopicIds
        : DEFAULT_USER_STATE.bookmarkedTopicIds,
      problemProgress:
        parsed.problemProgress && typeof parsed.problemProgress === 'object'
          ? parsed.problemProgress
          : {},
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

/**
 * Computes next spaced-repetition review timestamp (epoch ms):
 * - unseen: null
 * - solved_hints: due immediately if first attempt? Better: 1 day for first, 2 days after repeats
 * - mastered: 7 days * (reviewCount multiplier up to 30 days)
 */
export function computeNextReview(status: ProblemStatus, prevReviewCount: number): number | null {
  const now = Date.now();
  if (status === 'unseen') return null;
  if (status === 'solved_hints') {
    // Surface quickly for spaced repetition (0 days = immediately reviewable after 12h, let's set 12h so newly struggled problems show in queue or mark due within 24h)
    return now + Math.max(0.5, Math.min(2, prevReviewCount * 0.5)) * DAY_MS;
  }
  // Mastered: 7d -> 14d -> 30d
  const intervalDays = prevReviewCount <= 0 ? 7 : prevReviewCount === 1 ? 14 : 30;
  return now + intervalDays * DAY_MS;
}

export function isReviewDue(progress: ProblemProgress | undefined, now = Date.now()): boolean {
  if (!progress || progress.status === 'unseen') return false;
  if (progress.status === 'solved_hints') {
    // Show in Review Due queue right away if marked "Solved (with hints)" so users can actively re-attempt
    return true;
  }
  return progress.nextReviewDue !== null && progress.nextReviewDue <= now;
}

export function useStore() {
  const [state, setState] = useState<UserState>(() => loadState());

  // Sync to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const setActiveTrack = useCallback((track: RoadmapTrackId) => {
    setState((prev) => ({ ...prev, activeTrack: track }));
  }, []);

  const setStudyMode = useCallback((mode: StudyMode) => {
    setState((prev) => ({ ...prev, studyMode: mode }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleBookmark = useCallback((topicId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedTopicIds.includes(topicId);
      return {
        ...prev,
        bookmarkedTopicIds: exists
          ? prev.bookmarkedTopicIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedTopicIds, topicId],
      };
    });
  }, []);

  const setLastVisitedTopic = useCallback((topicId: string) => {
    setState((prev) =>
      prev.lastVisitedTopicId === topicId ? prev : { ...prev, lastVisitedTopicId: topicId },
    );
  }, []);

  const setProblemStatus = useCallback((problemId: string, status: ProblemStatus) => {
    setState((prev) => {
      const existing = prev.problemProgress[problemId] ?? getEmptyProblemProgress();
      const reviewCount = status === 'unseen' ? 0 : existing.reviewCount + 1;
      const nextReviewDue = computeNextReview(status, existing.reviewCount);
      return {
        ...prev,
        problemProgress: {
          ...prev.problemProgress,
          [problemId]: {
            ...existing,
            status,
            lastUpdated: Date.now(),
            nextReviewDue,
            reviewCount,
          },
        },
      };
    });
  }, []);

  const setProblemNotes = useCallback((problemId: string, notes: string) => {
    setState((prev) => {
      const existing = prev.problemProgress[problemId] ?? getEmptyProblemProgress();
      return {
        ...prev,
        problemProgress: {
          ...prev.problemProgress,
          [problemId]: {
            ...existing,
            notes,
            lastUpdated: Date.now(),
          },
        },
      };
    });
  }, []);

  const exportStateJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importStateJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<UserState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'JSON root must be an object.' };
      }
      const next: UserState = {
        version: 1,
        activeTrack: parsed.activeTrack === 'interview' ? 'interview' : 'learning',
        studyMode: parsed.studyMode === 'revision' ? 'revision' : 'learn',
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        bookmarkedTopicIds: Array.isArray(parsed.bookmarkedTopicIds)
          ? parsed.bookmarkedTopicIds.filter((id): id is string => typeof id === 'string')
          : [],
        lastVisitedTopicId:
          typeof parsed.lastVisitedTopicId === 'string' ? parsed.lastVisitedTopicId : null,
        problemProgress:
          parsed.problemProgress && typeof parsed.problemProgress === 'object'
            ? parsed.problemProgress
            : {},
      };
      setState(next);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON file. Please select a valid Aristotle export.' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_USER_STATE);
  }, []);

  return {
    state,
    setActiveTrack,
    setStudyMode,
    toggleTheme,
    setTheme,
    toggleBookmark,
    setLastVisitedTopic,
    setProblemStatus,
    setProblemNotes,
    exportStateJson,
    importStateJson,
    resetAllProgress,
  };
}
