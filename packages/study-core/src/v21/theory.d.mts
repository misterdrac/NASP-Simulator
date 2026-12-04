import type { Problem } from './model.d.mts';
export interface TheoryCard {
  id: string;
  lecture: string;
  title: string;
  reference: string;
  prompt: string;
  answer: string;
  alternatives: string[];
  hint: string;
  explanation: string;
}
export const theoryCards: TheoryCard[];
export function makeTheoryProblem(entry: { id: string; seed: number }): Problem;
