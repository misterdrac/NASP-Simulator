import type { Problem } from './model.d.mts';
export interface ProofCard extends Problem {
  method: string;
  criteria: string[];
  mistake: string;
  supplement: boolean;
  maxPoints: number;
}
export function proofWeights(maxPoints?: number): [number, number, number];
export const proofs: ProofCard[];
export const proofsById: Map<string, ProofCard>;
