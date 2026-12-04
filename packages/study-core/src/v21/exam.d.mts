import type { AnswerValue, Attempt, Draft, Field, PlanEntry, QuestionKind, Round, SessionKind } from './model.d.mts';
export const minExamMinutes: number;
export const maxExamMinutes: number;
export function isExamDuration(minutes: unknown): boolean;
export function remainingExamSeconds(deadline: number, now?: number): number;
export function formatExamTime(seconds: number): string;
export function elapsedMilliseconds(draft: Draft | undefined | null, now?: number): number;
export function pauseDraft(draft: Draft): void;
export function blankAnswer(field: Field): AnswerValue;
export function restoreDrafts(
  kind: SessionKind,
  round: Partial<Round> & { plan: PlanEntry[] },
  active: boolean,
  now?: number
): Draft[];
export type DraftStatus = 'empty' | 'partial' | 'complete' | 'skipped';
export function fieldsStatus(fields: Field[], draft: Partial<Draft> | undefined | null): DraftStatus;
export function draftStatus(item: PlanEntry, draft: Draft | undefined, kind?: SessionKind | QuestionKind): DraftStatus;
export function collectAttempts(
  kind: SessionKind,
  session: { plan: PlanEntry[]; drafts: Draft[] },
  finishedAt: number,
  includeEmpty: boolean
): Attempt[];
