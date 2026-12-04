import type { AnswerValue, Field, Problem } from './model.d.mts';
export { TARGET_SECONDS, shuffle, number } from './problem-format.mjs';
export const lectures: Array<[string, string]>;
export const types: Array<{ id: string; lecture: string; title: string; reference: string }>;
export function makeProblem(entry: { id: string; seed: number }): Problem;
export function parseNumber(raw: unknown): number;
export function pointsForMarks(marks: number[], maxPoints: number): number;
export function grade(
  problem: { fields: Field[]; maxPoints?: number | undefined },
  answers: AnswerValue[],
  skipped?: boolean
): { marks: number[]; points: number };
