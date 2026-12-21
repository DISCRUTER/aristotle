export type TopicCategory = 'data-structures' | 'algorithms' | 'patterns';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemStatus = 'unseen' | 'solved_hints' | 'mastered';

export type StudyMode = 'learn' | 'revision';

export type RoadmapTrackId = 'learning' | 'interview';

export type VisualizerType = 'binary-search' | 'sliding-window' | 'bfs-dfs';

export interface TriggerRule {
  signal: string;
  tryApproach: string;
  example?: string;
}

export interface ComplexityRow {
  operation: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  note: string;
}

export interface PythonGotcha {
  title: string;
  detail: string;
  snippet?: string;
}

export interface CodeTemplate {
  title: string;
  description?: string;
  code: string;
}

export interface Topic {
  id: string;
  title: string;
  category: TopicCategory;
  shortDesc: string;
  complete: boolean;
  tags: string[];
  estimatedMinutes: number;
  visualizer?: VisualizerType;
  learn: {
    overview: string;
    analogy: {
      title: string;
      text: string;
    };
    whenToUse: string[];
    whenNotToUse: string[];
  };
  revisionSummary: string;
  triggers: TriggerRule[];
  complexities: ComplexityRow[];
  templates: CodeTemplate[];
  pythonGotchas: PythonGotcha[];
  pitfalls: string[];
}

export interface Problem {
  id: string;
  topicId: string;
  leetcodeNumber: number;
  title: string;
  difficulty: Difficulty;
  url: string;
  pattern: string;
  timeComplexity: string;
  spaceComplexity: string;
  hint: string;
  blind75?: boolean;
}

export interface RoadmapStep {
  topicId: string;
  title: string;
  focus: string;
  priority: 'Core' | 'High' | 'Bonus';
}

export interface RoadmapTrack {
  id: RoadmapTrackId;
  name: string;
  subtitle: string;
  description: string;
  steps: RoadmapStep[];
}

export interface ProblemProgress {
  status: ProblemStatus;
  lastUpdated: number;
  nextReviewDue: number | null; // epoch ms
  reviewCount: number;
  notes: string;
}

export interface UserState {
  version: number;
  activeTrack: RoadmapTrackId;
  studyMode: StudyMode;
  theme: 'dark' | 'light';
  bookmarkedTopicIds: string[];
  lastVisitedTopicId: string | null;
  problemProgress: Record<string, ProblemProgress>;
}

export type AppRoute =
  | { page: 'dashboard' }
  | { page: 'library'; category?: TopicCategory }
  | { page: 'topic'; topicId: string }
  | { page: 'cheatsheet' };
