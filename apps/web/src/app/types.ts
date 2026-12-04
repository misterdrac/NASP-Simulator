import type { Draft, Field, PlanEntry, Problem, Recent, SessionKind, SessionResult } from '@nasp/study-core';

export type View = 'catalog' | 'question' | 'summary' | 'stats' | 'history-detail' | 'bank' | 'proofs' | 'lectures' | 'advent';
export type ShownQuestion = Problem;

/** The v21 round shape, so the v21 views render unchanged. */
export interface ClientSession {
  id: string;
  scope: string;
  exam: number;
  plan: PlanEntry[];
  drafts: Draft[];
  attempts: unknown[];
  index: number;
  finished: boolean;
  finishedAt?: number | null;
  startedAt?: number;
  deadline?: number;
  elapsedSeconds?: number;
  current?: unknown;
}

/** v21 `state` object (`nasp-vjezba-session-v2`), kept field-for-field for compatibility with saved data. */
export interface AppState {
  kind: SessionKind;
  exam: number;
  selections: Record<number, string>;
  sessions: Partial<Record<SessionKind, ClientSession | null>>;
  recent: Recent;
  theoryLength: number;
  problemCount: number;
  mockLength: number;
  finalLength: number;
  proofLecture: string;
  examMinutes: number;
  view: View;
  theme: 'light' | 'dark' | null;
  statsExam: string;
  statsKind: string;
  reviewId: string | null;
}

export interface StartRequest {
  kind: SessionKind;
  exam: number;
  scope: string;
  questionCount: number | undefined;
  examMinutes: number | undefined;
}

export type SubmitOutcome = { status: 'submitted'; result: SessionResult | null } | { status: 'failed'; message: string };

export interface AdventTaskView {
  day: number;
  lecture: string;
  title: string;
  prompt: string;
  given?: string | undefined;
  fields: Field[];
  hints: string[];
}

export type AdventCheckOutcome =
  { status: 'checked'; correct: boolean; marks: number[]; steps: string[] } | { status: 'incomplete' };

export interface AdventStore {
  solvedDays(): Promise<Set<number>>;
  task(day: number): Promise<AdventTaskView>;
  check(day: number, answers: Draft['answers'], checkedFields: Draft['checkedFields']): Promise<AdventCheckOutcome>;
}

/** Everything the controller saves goes through this store; the site keeps all data in the visitor's browser. */
export interface StudyStore {
  boot(): Promise<AppState>;
  persist(state: AppState): void;
  createSession(state: AppState, request: StartRequest, replacing: ClientSession | null): Promise<ClientSession | null>;
  discardSession(kind: SessionKind, session: ClientSession): Promise<boolean>;
  submit(kind: SessionKind, session: ClientSession, finishedAt: number): Promise<SubmitOutcome>;
  results(): SessionResult[];
  deleteResult(id: string): Promise<boolean>;
  assessProof(resultId: string, index: number, checks: boolean[]): Promise<boolean>;
  advent: AdventStore;
  connect(hooks: StoreHooks): void;
}

export interface StoreHooks {
  rerender(): void;
  storageError(): void;
  state(): AppState;
}
