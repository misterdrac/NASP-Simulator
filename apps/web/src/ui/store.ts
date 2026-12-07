/**
 * UI state and actions of the Preact app: a port of the state machine in app/controller.ts.
 * Views read `app`; actions change it and call `navigate` (full page change) or `touch` (light redraw).
 */
import { parseNumber } from '@nasp/study-core/v21/problems.mjs';
import { theoryLengths } from '@nasp/study-core/v21/practice.mjs';
import { elapsedMilliseconds, fieldsStatus, pauseDraft } from '@nasp/study-core/v21/exam.mjs';
import type { Draft, Field, SessionKind, SessionResult } from '@nasp/study-core';
import { completedCount, questionFor } from '../app/questions.ts';
import type { AppState, ClientSession, ShownQuestion, StudyStore, View } from '../app/types.ts';
import { ui } from '@lang/ui.ts';

export const isTimed = (kind: string) => kind === 'mock' || kind === 'final';

interface Shared {
  store: StudyStore;
  state: AppState;
  session: ClientSession | null | undefined;
  welcome: boolean;
  bankQuery: string;
  /** Number-field messages per question index, shown under the card. */
  invalid: Record<number, string>;
  busy: boolean;
  version: number;
  navigated: boolean;
  focus: boolean;
}

export const app = {} as Shared;
const listeners = new Set<() => void>();
export const subscribe = (listener: () => void) => (listeners.add(listener), () => void listeners.delete(listener));
const notify = () => {
  app.version++;
  for (const listener of listeners) listener();
};

/** A new page or filter: the view redraws, then the shell (navbar, hash, focus) syncs. */
export function navigate(focus = false) {
  app.navigated = true;
  app.focus = focus;
  notify();
}
/** A small change inside the page: only the view redraws. */
export const touch = notify;

export function save() {
  app.store.persist(app.state);
}

export function storageNotice(message: string) {
  const note = document.querySelector<HTMLElement>('#storage-note')!;
  note.textContent = message;
  note.hidden = !message;
}
export const storageError = () => storageNotice(ui.storageError);

export const savedResults = (): SessionResult[] => app.store.results();
export const currentDraft = (): Draft | undefined => app.session?.drafts?.[app.session.index];

/** Questions are rebuilt from their seed once per session; the same objects serve the sheet and the checks. */
const cards = new Map<string, ShownQuestion[]>();
export function questionCards(): ShownQuestion[] {
  const round = app.session!;
  const key = app.state.kind + round.id;
  let list = cards.get(key);
  if (!list || list.length !== round.plan.length) {
    list = round.plan.map(item => questionFor(app.state.kind, item));
    cards.clear();
    cards.set(key, list);
  }
  return list;
}

export const questionStatus = (index: number) =>
  fieldsStatus(questionCards()[index].fields as Field[], app.session!.drafts[index]);

export function confirmChange(title: string, description: string, label: string, action: () => void, destructive = true) {
  const dialog = document.querySelector<HTMLDialogElement>('#confirm-dialog')!;
  document.querySelector('#confirm-title')!.textContent = title;
  document.querySelector('#confirm-description')!.textContent = description;
  const button = document.querySelector('#confirm-action')!;
  button.textContent = label;
  button.className = 'button ' + (destructive ? 'danger' : 'primary');
  pending = action;
  dialog.returnValue = '';
  dialog.showModal();
}
let pending: (() => void) | null = null;
export function bindDialog() {
  const dialog = document.querySelector<HTMLDialogElement>('#confirm-dialog')!;
  dialog.addEventListener('close', () => {
    const action = pending;
    pending = null;
    if (dialog.returnValue === 'confirm') action?.();
  });
}

export function pauseClock() {
  const draft = currentDraft();
  if (!draft || !app.session || app.session.finished || draft.startedAt === null) return;
  pauseDraft(draft);
}
export const duration = () => Math.floor(elapsedMilliseconds(currentDraft()) / 1000);

export function openView(view: View) {
  if (app.state.view === 'question') pauseClock();
  if (view === 'question' && (!app.session || app.session.finished)) view = 'catalog';
  app.state.view = view;
  if (view === 'question') {
    currentDraft()!.startedAt = Date.now();
    if (app.state.kind !== 'final') app.state.exam = app.session!.exam;
  }
  save();
  navigate(true);
}

export function openPractice({ kind, exam, scope }: { kind: SessionKind; exam: number; scope: string }) {
  if (app.state.view === 'question') pauseClock();
  app.state.kind = kind;
  app.session = app.state.sessions[kind];
  app.state.exam = exam;
  app.state.selections[exam] = scope;
  app.state.view = 'catalog';
  save();
  navigate(true);
}

export function selectKind(kind: SessionKind) {
  if (app.state.view === 'question') pauseClock();
  app.state.kind = kind;
  app.session = app.state.sessions[kind];
  app.state.view = 'catalog';
  save();
  navigate(true);
}

export function start(scope = app.state.selections[app.state.exam], kind = app.state.kind, exam = app.state.exam) {
  const active = app.state.sessions[kind];
  if (active && !active.finished) {
    confirmChange(
      ui.confirm.newSessionTitle,
      ui.confirm.newSessionDescription,
      ui.confirm.newSessionAction,
      () => void createSession(scope, kind, exam, active)
    );
    return;
  }
  void createSession(scope, kind, exam, null);
}

async function createSession(scope: string, kind: SessionKind, exam: number, replacing: ClientSession | null) {
  if (app.busy) return;
  app.busy = true;
  const { state } = app;
  try {
    const questionCount =
      kind === 'theory'
        ? theoryLengths(scope)[state.theoryLength]
        : kind === 'mock'
          ? state.mockLength
          : kind === 'final'
            ? state.finalLength
            : kind === 'retry'
              ? undefined
              : state.problemCount;
    const created = await app.store.createSession(
      state,
      { kind, exam, scope, questionCount, examMinutes: isTimed(kind) ? state.examMinutes : undefined },
      replacing
    );
    if (!created) return;
    if (app.session && state.view === 'question') pauseClock();
    app.session = created;
    state.sessions[kind] = created;
    state.kind = kind;
    if (kind !== 'final') state.exam = exam;
    state.view = 'question';
    app.invalid = {};
    currentDraft()!.startedAt = Date.now();
    save();
    navigate(true);
  } finally {
    app.busy = false;
  }
}

/** Reports the first unreadable number, otherwise asks to confirm the submission. */
export function finish(jump: (index: number, invalid: number, message?: string) => void) {
  const { session: round, state } = app;
  if (!round || round.finished) return;
  const kind = state.kind;
  let incomplete = 0;
  for (const [index, entry] of round.plan.entries()) {
    const { fields } = questionCards()[index] ?? questionFor(kind, entry);
    const draft = round.drafts[index];
    const invalid = draft.skipped
      ? -1
      : fields.findIndex(
          (field, i) =>
            field.type === 'number' && (draft.answers[i] as string)?.trim() && !Number.isFinite(parseNumber(draft.answers[i]))
        );
    if (invalid >= 0) return jump(index, invalid);
    if (fieldsStatus(fields as Field[], draft) !== 'complete') incomplete++;
  }
  const detail = incomplete ? ui.confirm.incompleteItems(incomplete) : '';
  const title =
    kind === 'final' ? ui.confirm.submitFinalTitle : kind === 'mock' ? ui.confirm.submitMockTitle : ui.confirm.submitSessionTitle;
  confirmChange(
    title,
    detail + ui.confirm.submitDescription,
    ui.submitLabels[kind],
    () => void finishSession(kind, round),
    false
  );
}

async function finishSession(kind: SessionKind, round: ClientSession) {
  if (round.finished || app.busy) return;
  app.busy = true;
  try {
    const finishedAt = Date.now();
    const outcome = await app.store.submit(kind, round, finishedAt);
    if (outcome.status !== 'submitted') {
      storageNotice(outcome.message);
      navigate();
      return;
    }
    round.finished = true;
    round.finishedAt = outcome.result?.finishedAt ?? finishedAt;
    const showSummary = app.state.kind === kind && ['question', 'catalog'].includes(app.state.view);
    if (showSummary) app.state.view = 'summary';
    save();
    if (showSummary || app.state.view === 'stats') navigate(showSummary);
  } finally {
    app.busy = false;
  }
}

export function deleteSession() {
  if (!app.session || app.session.finished) return;
  const target = app.session;
  confirmChange(ui.confirm.deleteSessionTitle, ui.confirm.deleteSessionDescription, ui.common.deleteSession, async () => {
    if (target.finished) return;
    if (!(await app.store.discardSession(app.state.kind, target))) return;
    app.state.sessions[app.state.kind] = null;
    app.session = null;
    openView('catalog');
  });
}

export function deleteResult(id: string) {
  confirmChange(ui.confirm.deleteResultTitle, ui.confirm.deleteResultDescription, ui.common.deleteResult, async () => {
    if (!(await app.store.deleteResult(id))) return storageError();
    for (const kind of Object.keys(app.state.sessions) as SessionKind[]) {
      if (app.state.sessions[kind]?.id === id) app.state.sessions[kind] = null;
    }
    app.session = app.state.sessions[app.state.kind];
    app.state.reviewId = null;
    openView('stats');
  });
}

export const answeredCount = (round: ClientSession) => completedCount(round, app.state.kind);

export function leaveWelcome() {
  app.welcome = false;
  try {
    sessionStorage.setItem('nasp-welcomed', '1');
  } catch {
    // Without storage the welcome page simply shows again next visit.
  }
}
