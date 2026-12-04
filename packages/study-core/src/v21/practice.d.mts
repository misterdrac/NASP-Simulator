import type { PlanEntry, PlanSelection, Problem, QuestionKind, Recent, SessionKind, SessionResult } from './model.d.mts';
export const exams: Record<1 | 2 | 3, { title: string; range: string; lectures: Array<[string, string]> }>;
export function sourceFor(lecture: string): string;
export function practiceHref(kind: string, scope: string, exam: number): string;
export function practiceAt(hash: string): { kind: 'theory' | 'problems'; exam: number; scope: string } | null;
export function questionKind(
  kind: SessionKind | QuestionKind,
  entry: { kind?: QuestionKind | undefined } | undefined
): QuestionKind | SessionKind;
export function resolveQuestion(kind: SessionKind | QuestionKind, entry: PlanEntry): Problem;
export function validEntry(kind: SessionKind | QuestionKind, entry: unknown): boolean;
export function variantOf(problem: Problem): string;
export function theoryLengths(scope: string): number[];
export const practiceLengths: number[];
export function createPlan(
  options: { kind: 'problems' | 'theory'; exam: number; scope: string; questionCount: number | undefined },
  history?: Recent,
  rng?: () => number
): PlanSelection;
export const mockLengths: number[];
export const examPoints: { mock: number; final: number };
export function withExamPoints(plan: PlanEntry[], kind: 'mock' | 'final'): PlanEntry[];
export function mockComposition(count: number): { problems: number; theory: number };
export function createMockPlan(exam: number, count: number, history: Recent, rng?: () => number): PlanSelection;
export const finalLengths: number[];
export function finalComposition(count: number): { problems: number; theory: number; proof: number };
export function createFinalPlan(count: number, history?: Recent, rng?: () => number): PlanSelection;
export interface RetryTopic {
  kind: QuestionKind;
  card: { id: string; lecture: string; title: string };
  loss: number;
  variant?: string;
  problem: unknown;
}
export function retryTopics(results: SessionResult[], exam: number): RetryTopic[];
export function createRetryPlan(topics: RetryTopic[], history: Recent, rng?: () => number): PlanSelection;
