/**
 * Browser storage: everything stays in this browser under the v21 keys, so existing saved sessions,
 * results and Advent ticks keep working. The restore and migration rules are v21 `app.mjs` verbatim.
 */
import { makeProblem, grade } from '@nasp/study-core/v21/problems.mjs';
import {
  createFinalPlan,
  createMockPlan,
  createPlan,
  createRetryPlan,
  finalLengths,
  mockLengths,
  practiceLengths,
  retryTopics,
  validEntry,
  variantOf,
  withExamPoints
} from '@nasp/study-core/v21/practice.mjs';
import { collectAttempts, fieldsStatus, isExamDuration, minExamMinutes, restoreDrafts } from '@nasp/study-core/v21/exam.mjs';
import { assessProof, readResults, resultPrefix, sessionId, sessionResult } from '@nasp/study-core/v21/results.mjs';
import { adventPlan } from '@nasp/study-core/v21/advent.mjs';
import type { PlanEntry, SessionKind, SessionResult } from '@nasp/study-core';
import type { AdventStore, AppState, ClientSession, StoreHooks, StudyStore } from '../app/types.ts';

const key = 'nasp-vjezba-session-v2';
const adventPrefix = 'nasp-vjezba-advent-v1:';
const sessionKinds: SessionKind[] = ['problems', 'theory', 'mock', 'final', 'retry'];
const isTimed = (kind: SessionKind) => kind === 'mock' || kind === 'final';

type StoredRound = ClientSession & { attempts: Array<Record<string, unknown>>; plan: PlanEntry[] };

function restoreRound(round: StoredRound | null | undefined, kind: SessionKind, active: boolean): StoredRound | null {
  if (!round?.plan?.length || !round.plan.every(item => validEntry(kind, item))) return null;
  if (isTimed(kind) && (!Array.isArray(round.drafts) || !Number.isFinite(round.deadline))) return null;
  if (round.index < 0 || round.index >= round.plan.length) round.index = 0;
  if (!round.drafts && round.attempts[round.index]) {
    // Older versions stored the current answer outside the attempted items.
    round.attempts[round.index].answers ??= (round.current as { answers?: unknown } | undefined)?.answers;
  }
  if (round.finished || (!round.drafts && round.attempts.length >= round.plan.length)) {
    round.finished = true;
    return round;
  }
  if (isTimed(kind) && round.plan.some(item => item.maxPoints === undefined))
    round.plan = withExamPoints(round.plan, kind as 'mock' | 'final');
  round.drafts = restoreDrafts(kind, round as never, active);
  delete round.current;
  round.attempts = [];
  return round;
}

function defaults(): AppState {
  return {
    kind: 'problems',
    exam: 1,
    selections: { 1: 'mixed', 2: 'mixed' },
    sessions: {},
    recent: { problems: {}, theory: {} },
    theoryLength: 1,
    problemCount: practiceLengths[0],
    mockLength: mockLengths[0],
    finalLength: 10,
    proofLecture: 'all',
    examMinutes: minExamMinutes,
    view: 'catalog',
    theme: null,
    statsExam: 'all',
    statsKind: 'all',
    reviewId: null
  };
}

function restore(): AppState {
  const base = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as
      (AppState & { sessions: Record<string, StoredRound> }) | null;
    if (saved?.sessions && saved?.recent && saved?.selections) {
      for (const kind of sessionKinds) {
        const active = saved.view === 'question' && kind === saved.kind;
        saved.sessions[kind] = restoreRound(saved.sessions[kind] as StoredRound | null | undefined, kind, active) as StoredRound;
      }
      if (saved.view === 'question') {
        const round = saved.sessions[saved.kind];
        if (!round || round.finished) saved.view = round ? 'summary' : 'catalog';
      }
      if (saved.view === 'summary' && !saved.sessions[saved.kind]?.finished) saved.view = 'catalog';
      if (!isExamDuration(saved.examMinutes)) saved.examMinutes = base.examMinutes;
      if (!mockLengths.includes(saved.mockLength)) saved.mockLength = base.mockLength;
      if (!finalLengths.includes(saved.finalLength)) saved.finalLength = base.finalLength;
      if (!practiceLengths.includes(saved.problemCount)) saved.problemCount = base.problemCount;
      return { ...base, ...saved };
    }
    const old = JSON.parse(localStorage.getItem('nasp-vjezba-session-v1') ?? 'null');
    if (old?.session?.plan?.length && old.session.plan.every((item: unknown) => validEntry('problems', item))) {
      const round = old.session;
      const restored = restoreRound(
        { ...round, scope: round.mode, exam: 1, current: { ...round.current, elapsedMs: 0 } },
        'problems',
        !round.finished
      )!;
      base.sessions.problems = restored;
      base.selections[1] = old.selection ?? 'mixed';
      base.view = restored.finished ? 'summary' : 'question';
      for (const item of round.plan as PlanEntry[]) {
        const known = base.recent.problems[item.id] ?? [];
        base.recent.problems[item.id] = [...known, variantOf(makeProblem(item))];
      }
    }
  } catch {
    // Unreadable storage starts from the defaults, as in v21.
  }
  return base;
}

export function createBrowserStore(): StudyStore {
  let hooks: StoreHooks;
  const unsavedResults = new Map<string, SessionResult>();

  function storeResult(result: SessionResult, replaceExisting = false) {
    try {
      const itemKey = resultPrefix + result.id;
      if (replaceExisting || !localStorage.getItem(itemKey)) localStorage.setItem(itemKey, JSON.stringify(result));
      unsavedResults.delete(result.id);
    } catch {
      unsavedResults.set(result.id, result);
      hooks?.storageError();
    }
  }

  function savedResults(): SessionResult[] {
    let stored: SessionResult[] = [];
    try {
      stored = readResults(localStorage);
    } catch {
      hooks?.storageError();
    }
    const saved = new Map(stored.map(result => [result.id, result]));
    for (const result of unsavedResults.values()) saved.set(result.id, result);
    return [...saved.values()].sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));
  }

  function persist(state: AppState) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      hooks?.storageError();
    }
  }

  /** v21 `migrateResults`: finished practice rounds from older versions get a stored result. */
  function migrateResults(state: AppState) {
    for (const kind of ['problems', 'theory'] as const) {
      const round = state.sessions[kind] as StoredRound | null | undefined;
      if (!round?.finished || round.id) continue;
      round.id = sessionId(kind, round as never);
      if (round.attempts.length) storeResult(sessionResult(kind, round as never, round.finishedAt));
      persist(state);
    }
  }

  const advent: AdventStore = {
    async solvedDays() {
      const days = new Set<number>();
      try {
        adventPlan.forEach((_, index) => {
          if (localStorage.getItem(adventPrefix + (index + 1)) === '1') days.add(index + 1);
        });
      } catch {
        // Unreadable storage shows an empty calendar, as in v21.
      }
      return days;
    },
    async task(day) {
      const problem = makeProblem(adventPlan[day - 1]);
      return {
        day,
        lecture: problem.lecture,
        title: problem.title,
        prompt: problem.prompt,
        given: problem.given,
        fields: problem.fields,
        hints: problem.hints ?? []
      };
    },
    async check(day, answers, checkedFields) {
      const problem = makeProblem(adventPlan[day - 1]);
      if (fieldsStatus(problem.fields, { answers, checkedFields }) !== 'complete') return { status: 'incomplete' };
      const { marks } = grade(problem, answers);
      const correct = marks.every(mark => mark === 1);
      if (correct) {
        try {
          localStorage.setItem(adventPrefix + day, '1');
        } catch {
          hooks?.storageError();
        }
      }
      return { status: 'checked', correct, marks, steps: problem.steps };
    }
  };

  return {
    async boot() {
      const state = restore();
      migrateResults(state);
      return state;
    },
    persist,
    connect(connected) {
      hooks = connected;
      window.addEventListener('storage', event => {
        if (
          (event.key === null || event.key.startsWith(resultPrefix)) &&
          ['stats', 'history-detail'].includes(hooks.state().view)
        )
          hooks.rerender();
      });
    },
    async createSession(state, { kind, exam, scope, questionCount }) {
      let selection;
      if (kind === 'mock') selection = createMockPlan(exam, state.mockLength, state.recent);
      else if (kind === 'final') selection = createFinalPlan(state.finalLength, state.recent);
      else if (kind === 'retry') selection = createRetryPlan(retryTopics(savedResults(), exam), state.recent);
      else selection = createPlan({ kind, exam, scope, questionCount }, state.recent[kind]);
      const { plan, recent } = selection;
      if (!plan.length) return null;
      const round: ClientSession = {
        id: crypto.randomUUID(),
        scope,
        exam,
        plan,
        attempts: [],
        index: 0,
        finished: false,
        drafts: []
      };
      if (isTimed(kind) || kind === 'retry') state.recent = recent;
      else state.recent[kind] = recent;
      if (isTimed(kind)) {
        round.startedAt = Date.now();
        round.deadline = round.startedAt + state.examMinutes * 60 * 1000;
      }
      round.drafts = restoreDrafts(kind, round as never, true);
      return round;
    },
    async discardSession() {
      return true;
    },
    async submit(kind, round, finishedAt) {
      const timed = isTimed(kind);
      if (timed) round.elapsedSeconds = Math.floor(Math.max(0, finishedAt - round.startedAt!) / 1000);
      round.attempts = collectAttempts(kind, round as never, finishedAt, timed);
      round.id ??= sessionId(kind, round as never);
      const result = round.attempts.length ? sessionResult(kind, round as never, finishedAt) : null;
      if (result) storeResult(result);
      return { status: 'submitted', result };
    },
    results: savedResults,
    async deleteResult(id) {
      try {
        localStorage.removeItem(resultPrefix + id);
      } catch {
        if (!unsavedResults.has(id)) return false;
      }
      unsavedResults.delete(id);
      return true;
    },
    async assessProof(resultId, index, checks) {
      const result = savedResults().find(item => item.id === resultId);
      if (!result || !assessProof(result, index, checks)) return false;
      storeResult(result, true);
      return true;
    },
    advent
  };
}
