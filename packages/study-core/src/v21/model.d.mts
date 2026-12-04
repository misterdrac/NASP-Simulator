// Shapes produced and consumed by the verbatim v21 modules in this folder.
export type SessionKind = 'problems' | 'theory' | 'mock' | 'final' | 'retry';
export type QuestionKind = 'problems' | 'theory' | 'proof';

export interface NumberField {
  type: 'number';
  label: string;
  answer: number;
  decimals: boolean;
}
export interface SingleField {
  type: 'single';
  label: string;
  answer: string;
  options: string[];
}
export interface MultiField {
  type: 'multi';
  label: string;
  options: string[];
  answer: string[];
}
export interface TextField {
  type: 'text';
  label: string;
}
export type Field = NumberField | SingleField | MultiField | TextField;

/** Draft value of one answer field: number text, option index, option indexes or proof text. */
export type AnswerValue = string | number | number[] | null;

export interface Problem {
  id: string;
  lecture: string;
  title: string;
  reference: string;
  prompt: string;
  given?: string;
  fields: Field[];
  steps: string[];
  hints?: string[];
  maxPoints?: number;
  variantKey?: unknown;
  criteria?: string[];
  mistake?: string;
  method?: string;
  supplement?: boolean;
}

export interface PlanEntry {
  id: string;
  seed: number;
  kind?: QuestionKind;
  maxPoints?: number;
}

export interface Draft {
  answers: AnswerValue[];
  elapsedMs: number;
  startedAt: number | null;
  flagged: boolean;
  skipped: boolean;
  checkedFields: Record<number, boolean>;
  legacyGrade?: { marks: number[]; points: number };
  confirmed?: boolean;
}

export interface Attempt {
  id: string;
  position: number;
  answers?: AnswerValue[] | undefined;
  seconds: number;
  skipped: boolean;
  marks?: number[];
  points?: number;
}

export interface Round {
  id?: string;
  scope: string;
  exam: number;
  plan: PlanEntry[];
  drafts: Draft[];
  attempts: Attempt[];
  index: number;
  finished: boolean;
  finishedAt?: number | null;
  startedAt?: number;
  deadline?: number;
  elapsedSeconds?: number;
  timedOut?: boolean;
}

export interface ResultProblem {
  id: string;
  lecture: string;
  title: string;
  reference: string;
  prompt: string;
  given?: string | undefined;
  fields: Field[];
  steps: string[];
  criteria?: string[] | undefined;
  mistake?: string | undefined;
  maxPoints: number;
}

export interface ResultEntry {
  kind: QuestionKind;
  variant?: string | undefined;
  problem: ResultProblem;
  attempt: { id: string; answers?: AnswerValue[] | undefined; seconds: number; skipped: boolean; position?: number | undefined };
  marks: Array<number | boolean> | null;
  points: number | null;
}

export interface SessionResult {
  id: string;
  kind: SessionKind;
  exam: number;
  scope: string;
  finishedAt: number | null;
  planned: number;
  elapsedSeconds?: number | undefined;
  timedOut?: boolean | undefined;
  entries: ResultEntry[];
}

export interface Totals {
  count: number;
  points: number;
  max: number;
  correct: number;
  partial: number;
  wrong: number;
  skipped: number;
  seconds: number;
  pending?: number;
  pendingMax?: number;
}

/** Recently seen variants; v21 keeps a loosely typed nested record. */
export type Recent = Record<string, any>;
export interface PlanSelection {
  plan: PlanEntry[];
  recent: Recent;
}
