import type { ResultEntry, Round, SessionKind, SessionResult, Totals } from './model.d.mts';
export const resultPrefix: string;
export function sessionId(kind: SessionKind, session: Partial<Round> & { plan: Round['plan'] }): string;
export function sessionResult(
  kind: SessionKind,
  session: Pick<Round, 'plan' | 'attempts' | 'exam' | 'scope'> & Partial<Round>,
  finishedAt?: number | null
): SessionResult;
export function assessProof(result: SessionResult, index: number, checks: unknown[]): boolean;
export function readResults(storage: Storage): SessionResult[];
export function resultTotals(entries: Array<Pick<ResultEntry, 'problem' | 'attempt' | 'points'>>): Totals;
