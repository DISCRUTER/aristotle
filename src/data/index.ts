import topicsRaw from '../../data/topics.json';
import roadmapsRaw from '../../data/roadmaps.json';
import problemsRaw from '../../data/problems.json';
import type { Problem, RoadmapTrack, Topic } from '../types/dsa';

export const topics: Topic[] = topicsRaw as Topic[];
export const roadmaps: RoadmapTrack[] = roadmapsRaw as RoadmapTrack[];
export const problems: Problem[] = problemsRaw as Problem[];

export const topicMap: Map<string, Topic> = new Map(topics.map((t) => [t.id, t]));
export const problemMap: Map<string, Problem> = new Map(problems.map((p) => [p.id, p]));

export function getProblemsForTopic(topicId: string): Problem[] {
  return problems.filter((p) => p.topicId === topicId);
}

export function getTopicById(topicId: string): Topic | undefined {
  return topicMap.get(topicId);
}

export function getRoadmapById(trackId: string): RoadmapTrack {
  return roadmaps.find((r) => r.id === trackId) ?? roadmaps[0];
}
