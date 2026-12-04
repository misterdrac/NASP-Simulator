/**
 * Study controller ported from v21 `app.mjs`. Rendering, routes, clocks, confirmations and the
 * summary/statistics views follow v21 line by line; everything is saved in this browser through a
 * StudyStore (the v21 localStorage keys).
 */
import { lectures, types, TARGET_SECONDS, parseNumber, number } from '@nasp/study-core/v21/problems.mjs';
import { theoryCards } from '@nasp/study-core/v21/theory.mjs';
import {
  exams,
  sourceFor,
  resolveQuestion,
  theoryLengths,
  mockComposition,
  mockLengths,
  finalComposition,
  finalLengths,
  examPoints,
  retryTopics,
  practiceAt,
  practiceHref,
  practiceLengths
} from '@nasp/study-core/v21/practice.mjs';
import { resultTotals } from '@nasp/study-core/v21/results.mjs';
import { proofs, proofWeights } from '@nasp/study-core/v21/proofs.mjs';
import { lectureAt, lectureGuide, mountLectureGuide } from '@nasp/study-core/v21/lecture-guide.mjs';
import { mountResultReaction, resultReaction } from '@nasp/study-core/v21/veteran.mjs';
import { escape, readAnswer, renderField } from '@nasp/study-core/v21/answer-fields.mjs';
import {
  elapsedMilliseconds,
  pauseDraft,
  fieldsStatus,
  minExamMinutes,
  maxExamMinutes,
  isExamDuration,
  remainingExamSeconds,
  formatExamTime
} from '@nasp/study-core/v21/exam.mjs';
import type { Draft, Field, ResultEntry, SessionKind, SessionResult, Totals } from '@nasp/study-core';
import { adventHouseMarkup, mountAdvent } from '../views/advent-view.ts';
import { syncThemeColor } from './preferences.ts';
import { downloadCsv, statisticsCsv } from './statistics-csv.ts';
import { completedCount, kindOf, questionFor } from './questions.ts';
import type { AppState, ClientSession, ShownQuestion, StudyStore, View } from './types.ts';
import { ui } from '@lang/ui.ts';

const isTimed = (kind: string) => kind === 'mock' || kind === 'final';
const submitLabels: Record<SessionKind, string> = ui.submitLabels;
const routes: Record<string, string> = { lectures: '#predavanja', bank: '#banka-pitanja', proofs: '#dokazi', advent: '#advent' };
const lectureTitle = Object.fromEntries(lectures) as Record<string, string>;
const typeById = Object.fromEntries(types.map(type => [type.id, type]));
const nameFor = (scope: string) => lectureTitle[scope] ?? typeById[scope]?.title ?? ui.common.mixedPractice;
const headingFor = (exam: number) => exams[exam as 1 | 2 | 3].title + ' · ' + exams[exam as 1 | 2 | 3].range;

let store: StudyStore;
let state: AppState;
let session: ClientSession | null | undefined;
let screen: HTMLElement;
let siteHeader: HTMLElement;
let kindButtons: HTMLElement;
let statsButton: HTMLElement;
let themeToggle: HTMLElement;
let dialog: HTMLDialogElement;
let storageNote: HTMLElement;
let studyLinks: Array<[string, HTMLElement]>;
let bankQuery = '';
let confirmAction: (() => void) | null = null;
let questionCards: ShownQuestion[] = [];
let readingFrame: number | undefined;
let jumpedScrollY: number | undefined;
let attemptToolbar: HTMLElement | null = null;
let busy = false;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const stickyControls = new ResizeObserver(syncScrollOffsets);

function routeForHash(): string | undefined {
  if (lectureAt(location.hash)) return 'lectures';
  return Object.keys(routes).find(view => routes[view] === location.hash);
}

function syncScrollOffsets() {
  const styles = document.documentElement.style;
  styles.setProperty('--site-header-height', siteHeader.offsetHeight + 'px');
  styles.setProperty('--attempt-toolbar-height', (attemptToolbar?.offsetHeight ?? 0) + 'px');
}

function storageError() {
  storageNote.textContent = ui.storageError;
  storageNote.hidden = false;
}

function notify(message: string) {
  storageNote.textContent = message;
  storageNote.hidden = !message;
}

function save() {
  store.persist(state);
}

const savedResults = (): SessionResult[] => store.results();

function applyTheme() {
  const dark = state.theme ? state.theme === 'dark' : systemTheme.matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(dark));
  syncThemeColor();
}

function confirmChange(title: string, description: string, label: string, action: () => void, destructive = true) {
  document.querySelector('#confirm-title')!.textContent = title;
  document.querySelector('#confirm-description')!.textContent = description;
  const button = document.querySelector('#confirm-action')!;
  button.textContent = label;
  button.className = 'button ' + (destructive ? 'danger' : 'primary');
  confirmAction = action;
  dialog.returnValue = '';
  dialog.showModal();
}

function currentDraft(): Draft | undefined {
  return session?.drafts?.[session.index];
}

function start(scope = state.selections[state.exam], kind = state.kind, exam = state.exam) {
  const active = state.sessions[kind];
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
  if (busy) return;
  busy = true;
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
    const created = await store.createSession(
      state,
      { kind, exam, scope, questionCount, examMinutes: isTimed(kind) ? state.examMinutes : undefined },
      replacing
    );
    if (!created) return;
    if (session && state.view === 'question') pauseClock();
    session = created;
    state.sessions[kind] = session;
    state.kind = kind;
    if (kind !== 'final') state.exam = exam;
    state.view = 'question';
    currentDraft()!.startedAt = Date.now();
    save();
    render(true);
  } finally {
    busy = false;
  }
}

function pauseClock() {
  const draft = currentDraft();
  if (!draft || !session || session.finished || draft.startedAt === null) return;
  pauseDraft(draft);
}

function duration() {
  return Math.floor(elapsedMilliseconds(currentDraft()) / 1000);
}

function time(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

function showInvalidNumber(index: number, invalid: number, message = ui.invalidNumber) {
  if (state.view !== 'question') openView('question');
  if (state.view !== 'question') return;
  jumpToItem(index);
  const card = screen.querySelector('#stavka-' + (index + 1))!;
  const input = card.querySelector('[data-index="' + invalid + '"]') as HTMLElement;
  card.querySelector('.validation')!.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.focus({ preventScroll: true });
}

function finish() {
  if (!session || session.finished) return;
  const kind = state.kind;
  const round = session;
  let incomplete = 0;
  for (const [index, entry] of round.plan.entries()) {
    const { fields } = questionCards[index] ?? questionFor(kind, entry);
    const draft = round.drafts[index];
    const invalid = draft.skipped
      ? -1
      : fields.findIndex(
          (field, i) =>
            field.type === 'number' && (draft.answers[i] as string)?.trim() && !Number.isFinite(parseNumber(draft.answers[i]))
        );
    if (invalid >= 0) return showInvalidNumber(index, invalid);
    if (fieldsStatus(fields as Field[], draft) !== 'complete') incomplete++;
  }
  const detail = incomplete ? ui.confirm.incompleteItems(incomplete) : '';
  const title =
    kind === 'final' ? ui.confirm.submitFinalTitle : kind === 'mock' ? ui.confirm.submitMockTitle : ui.confirm.submitSessionTitle;
  confirmChange(title, detail + ui.confirm.submitDescription, submitLabels[kind], () => void finishSession(kind, round), false);
}

async function finishSession(kind: SessionKind, round: ClientSession) {
  if (round.finished || busy) return;
  busy = true;
  try {
    const finishedAt = Date.now();
    const outcome = await store.submit(kind, round, finishedAt);
    if (outcome.status !== 'submitted') {
      notify(outcome.message);
      render();
      return;
    }
    round.finished = true;
    round.finishedAt = outcome.result?.finishedAt ?? finishedAt;
    const showSummary = state.kind === kind && ['question', 'catalog'].includes(state.view);
    if (showSummary) state.view = 'summary';
    save();
    if (showSummary || state.view === 'stats') render(showSummary);
  } finally {
    busy = false;
  }
}

function deleteSession() {
  if (!session || session.finished) return;
  const target = session;
  confirmChange(ui.confirm.deleteSessionTitle, ui.confirm.deleteSessionDescription, ui.common.deleteSession, async () => {
    if (target.finished) return;
    if (!(await store.discardSession(state.kind, target))) return;
    state.sessions[state.kind] = null;
    session = null;
    openView('catalog');
  });
}

function deleteResult(id: string) {
  confirmChange(ui.confirm.deleteResultTitle, ui.confirm.deleteResultDescription, ui.common.deleteResult, async () => {
    if (!(await store.deleteResult(id))) {
      storageError();
      return;
    }
    for (const kind of Object.keys(state.sessions) as SessionKind[]) {
      if (state.sessions[kind]?.id === id) state.sessions[kind] = null;
    }
    session = state.sessions[state.kind];
    state.reviewId = null;
    openView('stats');
  });
}

function openView(view: View) {
  if (state.view === 'question') pauseClock();
  if (view === 'question' && (!session || session.finished)) view = 'catalog';
  state.view = view;
  if (view === 'question') {
    currentDraft()!.startedAt = Date.now();
    if (state.kind !== 'final') state.exam = session!.exam;
  }
  save();
  render(true);
}

function openPractice({ kind, exam, scope }: { kind: SessionKind; exam: number; scope: string }) {
  if (state.view === 'question') pauseClock();
  state.kind = kind;
  session = state.sessions[kind];
  state.exam = exam;
  state.selections[exam] = scope;
  state.view = 'catalog';
  save();
  render(true);
}

function selectExam() {
  return (
    '<label for="exam-select">' +
    ui.common.exam +
    '<select id="exam-select">' +
    ([1, 2] as const)
      .map(id => '<option value="' + id + '"' + (id === state.exam ? ' selected' : '') + '>' + exams[id].title + '</option>')
      .join('') +
    '</select></label>'
  );
}

function studyFilters() {
  const scope = state.selections[state.exam];
  const lessons = [
    ['mixed', ui.common.allLectures],
    ...exams[state.exam as 1 | 2].lectures.map(([id, title]) => [id, id + ' · ' + title])
  ];
  return (
    '<div class="study-filters" role="group" aria-label="' +
    ui.filters.groupLabel +
    '">' +
    selectExam() +
    '<label for="lecture-select">' +
    ui.common.material +
    '<select id="lecture-select">' +
    lessons
      .map(([id, title]) => '<option value="' + id + '"' + (scope === id ? ' selected' : '') + '>' + title + '</option>')
      .join('') +
    '</select></label></div>'
  );
}

function render(focus = false) {
  const reviewed = state.view === 'history-detail' && savedResults().find(result => result.id === state.reviewId);
  if (state.view === 'history-detail' && !reviewed) {
    state.reviewId = null;
    state.view = 'stats';
  }
  for (const button of kindButtons.querySelectorAll<HTMLElement>('[data-kind]')) {
    button.setAttribute(
      'aria-pressed',
      String((state.view === 'catalog' || state.view === 'question') && button.dataset.kind === state.kind)
    );
  }
  statsButton.setAttribute(
    'aria-pressed',
    String(
      ['stats', 'summary', 'history-detail'].includes(state.view) ||
        (state.kind === 'retry' && ['catalog', 'question'].includes(state.view))
    )
  );
  for (const [view, link] of studyLinks) {
    if (state.view === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const viewRoute = routes[state.view];
  if (viewRoute && routeForHash() !== state.view) history.replaceState(null, '', viewRoute);
  else if (!viewRoute) {
    const practice = practiceAt(location.hash);
    const matchingPractice =
      practice &&
      state.view === 'catalog' &&
      state.kind === practice.kind &&
      state.exam === practice.exam &&
      state.selections[state.exam] === practice.scope;
    if (routeForHash() || (practice && !matchingPractice)) history.replaceState(null, '', location.pathname + location.search);
  }
  screen.dataset.kind = state.kind;
  screen.dataset.view = state.view;
  questionCards = [];
  jumpedScrollY = undefined;
  if (state.view === 'question' && session && !session.finished) {
    questionCards = session.plan.map(item => questionFor(state.kind, item));
    screen.innerHTML = questionSheet();
  } else if (state.view === 'summary' && session?.finished) {
    const result = savedResults().find(item => item.id === session!.id);
    if (result) {
      screen.innerHTML = summary(result);
      mountResultReaction(screen, result.id);
    } else screen.innerHTML = emptySummary();
  } else if (reviewed) screen.innerHTML = summary(reviewed, true);
  else if (state.view === 'stats') screen.innerHTML = statistics();
  else if (state.view === 'bank') {
    screen.innerHTML = bank();
    showBankResults();
  } else if (state.view === 'proofs') screen.innerHTML = proofGuide();
  else if (state.view === 'lectures') {
    screen.innerHTML = lectureGuide(lectureAt(location.hash));
    mountLectureGuide(screen);
  } else if (state.view === 'advent') {
    screen.innerHTML = adventHouseMarkup();
    void mountAdvent(screen, store.advent, storageError);
  } else {
    if (state.view === 'question' || state.view === 'summary') state.view = 'catalog';
    screen.dataset.view = state.view;
    screen.innerHTML = ready();
  }
  if (attemptToolbar) stickyControls.unobserve(attemptToolbar);
  attemptToolbar = screen.querySelector('.attempt-toolbar');
  if (attemptToolbar) stickyControls.observe(attemptToolbar);
  syncScrollOffsets();
  updateClock();
  if (state.view === 'question' && session && session.index > 0) {
    jumpToItem(session.index, focus);
  } else if (focus) {
    const target = state.view === 'lectures' && lectureAt(location.hash) ? location.hash : 'h1';
    const heading = screen.querySelector<HTMLElement>(target);
    if (target === 'h1') window.scrollTo({ top: 0 });
    else heading?.scrollIntoView({ block: 'start' });
    heading?.focus({ preventScroll: true });
  }
}

/** A summary whose result was not stored (no answered items), as v21 shows it. */
function emptySummary() {
  return (
    '<header class="intro"><p class="eyebrow">' +
    modeName(state.kind) +
    ' · ' +
    headingFor(session!.exam) +
    '</p><h1 tabindex="-1">' +
    ui.summary.title +
    '</h1></header><p class="empty-state">' +
    ui.summary.noProcessedItems +
    '</p>' +
    '<div class="summary-actions"><button type="button" class="button primary" data-action="catalog">' +
    ui.common.chooseNewPractice +
    '</button>' +
    '<button type="button" class="button secondary" data-action="stats">' +
    ui.common.statistics +
    '</button></div>'
  );
}

function sessionControls() {
  return (
    '<button type="button" class="button text-button" data-action="finish">' +
    submitLabels[state.kind] +
    '</button>' +
    '<button type="button" class="button text-button danger-text" data-action="delete-session">' +
    ui.common.deleteSession +
    '</button>'
  );
}

function resumeCard(heading: string, detail: string) {
  return (
    '<div class="resume"><p><strong>' +
    heading +
    '</strong><br>' +
    detail +
    '</p><div class="launch-actions"><button type="button" class="button secondary" data-action="resume">' +
    ui.common.resumeSession +
    '</button>' +
    sessionControls() +
    '</div></div>'
  );
}

function durationSetting() {
  return (
    '<label for="exam-minutes">' +
    ui.filters.timeLimit +
    ' <input id="exam-minutes" type="number" min="' +
    minExamMinutes +
    '" max="' +
    maxExamMinutes +
    '" step="1" required value="' +
    state.examMinutes +
    '" aria-label="' +
    ui.filters.timeLimitAria +
    '" aria-describedby="exam-minutes-range"><small id="exam-minutes-range">' +
    ui.filters.timeLimitRange(minExamMinutes, maxExamMinutes) +
    '</small></label>'
  );
}

function runningExamTime() {
  const seconds = remainingExamSeconds(session!.deadline!);
  return (
    ui.ready.examTimePrefix +
    '<strong id="exam-remaining"' +
    (seconds <= 0 ? ' class="over"' : '') +
    '>' +
    formatExamTime(seconds) +
    '</strong>'
  );
}

function mixedReady(kind: SessionKind) {
  const mock = kind === 'mock';
  const topics = mock ? [] : retryTopics(savedResults(), state.exam);
  const heading = mock ? ui.modeNames.mock : ui.modeNames.retry;
  const intro = mock ? ui.ready.mockIntro : ui.ready.retryIntro;
  const count = mock ? state.mockLength : Math.min(topics.length, 8);
  const composition = mockComposition(count);
  const length = mock
    ? '<label>' +
      ui.common.itemCount +
      '<select id="mock-length">' +
      mockLengths
        .map(size => '<option value="' + size + '"' + (size === count ? ' selected' : '') + '>' + size + '</option>')
        .join('') +
      '</select></label>'
    : '';
  const active = session && !session.finished;
  const activeTime = !active
    ? ''
    : mock
      ? runningExamTime()
      : ' · ' + ui.common.answeredOf(completedCount(session!, state.kind), session!.plan.length);
  const description = mock
    ? ui.ready.mockDescription(composition.problems, composition.theory, examPoints.mock, count === 7)
    : ui.ready.retryDescription(count);
  return (
    '<header class="intro"><h1 tabindex="-1">' +
    heading +
    '</h1><p>' +
    intro +
    '</p></header>' +
    '<div class="study-filters' +
    (mock ? ' mock-filters' : '') +
    '" role="group" aria-label="' +
    ui.filters.sessionSettings +
    '">' +
    selectExam() +
    length +
    (mock ? durationSetting() : '') +
    '</div>' +
    (active ? resumeCard(ui.common.sessionInProgress, headingFor(session!.exam) + activeTime) : '') +
    (count
      ? '<section class="launch" aria-label="' +
        ui.common.startSessionLabel +
        '"><div><h2>' +
        headingFor(state.exam) +
        '</h2><p>' +
        description +
        '</p></div>' +
        '<button type="button" class="button primary" data-action="start">' +
        (mock ? ui.ready.startMock : ui.ready.startRetry) +
        '</button></section>'
      : '<p class="empty-state">' + ui.ready.noRetryMistakes + '</p>')
  );
}

function finalReady() {
  const count = state.finalLength;
  const { problems, theory, proof } = finalComposition(count);
  const active = session && !session.finished;
  const breakdown = ui.ready.finalBreakdown(problems, theory, proof, examPoints.final);
  return (
    '<header class="intro"><h1 tabindex="-1">' +
    ui.modeNames.final +
    '</h1><p>' +
    ui.ready.finalRange +
    '</p></header>' +
    (active ? resumeCard(ui.ready.finalInProgress, ui.common.itemsCount(session!.plan.length) + runningExamTime()) : '') +
    '<div class="study-filters"><label>' +
    ui.common.itemCount +
    '<select id="final-length">' +
    finalLengths
      .map(length => '<option value="' + length + '"' + (length === count ? ' selected' : '') + '>' + length + '</option>')
      .join('') +
    '</select></label>' +
    durationSetting() +
    '</div>' +
    '<section class="launch" aria-label="' +
    ui.ready.startFinalLabel +
    '"><div><h2>' +
    ui.ready.examComposition +
    '</h2><p>' +
    breakdown +
    '</p></div>' +
    '<button type="button" class="button primary" data-action="start">' +
    ui.ready.startFinal +
    '</button></section>' +
    '<p class="task-reference">' +
    ui.ready.proofFootnote +
    '</p>'
  );
}

function ready() {
  if (state.kind === 'final') return finalReady();
  if (state.kind === 'mock' || state.kind === 'retry') return mixedReady(state.kind);
  const exam = exams[state.exam as 1 | 2];
  const scope = state.selections[state.exam];
  const mixed = scope === 'mixed';
  const theory = state.kind === 'theory';
  const active = session && !session.finished;
  const included = mixed ? exam.lectures : exam.lectures.filter(([id]) => id === scope);
  const heading = mixed ? (theory ? ui.common.mixedQuiz : ui.common.mixedPractice) : nameFor(scope);
  const theoryOptions = theory ? theoryLengths(scope) : [];
  const count = mixed ? 7 : state.problemCount;
  const meta = theory ? ui.ready.theoryMeta : ui.ready.problemsMeta(count);
  const length = theory
    ? '<label class="length-control">' +
      ui.ready.questionCount +
      '<select data-theory-length>' +
      theoryOptions
        .map(
          (size, index) =>
            '<option value="' +
            index +
            '"' +
            (index === (theoryOptions[state.theoryLength] ? state.theoryLength : 1) ? ' selected' : '') +
            '>' +
            size +
            '</option>'
        )
        .join('') +
      '</select></label>'
    : '';
  const problemLength =
    !theory && !mixed
      ? '<label class="length-control">' +
        ui.ready.problemCount +
        '<select id="problem-count">' +
        practiceLengths
          .map(size => '<option value="' + size + '"' + (size === count ? ' selected' : '') + '>' + size + '</option>')
          .join('') +
        '</select></label>'
      : '';
  const activeLabel = active
    ? (session!.scope === 'mixed'
        ? nameFor(session!.scope) + ' · ' + exams[session!.exam as 1 | 2].title
        : nameFor(session!.scope)) +
      ' · ' +
      ui.common.answeredOf(completedCount(session!, state.kind), session!.plan.length)
    : '';

  const startLabel =
    active || session?.finished
      ? theory
        ? ui.ready.newQuiz
        : ui.ready.newPractice
      : theory
        ? ui.ready.startQuiz
        : ui.ready.startPractice;
  return (
    '<header class="intro"><h1 tabindex="-1">' +
    (theory ? ui.ready.theoryTitle : ui.ready.problemsTitle) +
    '</h1></header>' +
    studyFilters() +
    (active ? resumeCard(ui.common.sessionInProgress, activeLabel) : '') +
    '<section class="launch" aria-label="' +
    ui.common.startSessionLabel +
    '"><div><h2>' +
    heading +
    '</h2><p>' +
    meta +
    '</p></div>' +
    '<div class="launch-actions">' +
    length +
    problemLength +
    '<button type="button" class="button primary" data-action="start">' +
    startLabel +
    '</button></div></section>' +
    '<div class="study-crosslink"><a href="' +
    practiceHref(theory ? 'problems' : 'theory', scope, state.exam) +
    '">' +
    (theory ? ui.ready.problemsSameMaterial : ui.ready.theorySameMaterial) +
    '</a>' +
    (theory ? '<a href="#banka-pitanja">' + ui.ready.openBank + '</a>' : '') +
    '</div>' +
    (!theory && !mixed
      ? '<section class="results"><h2>' +
        ui.ready.practiceByType +
        '</h2><ul class="practice-types">' +
        types
          .filter(type => type.lecture === scope)
          .map(
            type =>
              '<li><button type="button" class="button secondary" data-repeat="' +
              type.id +
              '" data-exam="' +
              state.exam +
              '" data-kind="problems">' +
              escape(type.title) +
              '</button></li>'
          )
          .join('') +
        '</ul></section>'
      : '<details class="topics"><summary>' +
        (theory ? ui.ready.theoryTopics : ui.ready.problemTypes) +
        '</summary><ul>' +
        included
          .map(([id, title]) => {
            const pool: Array<{ lecture: string; title: string }> = theory ? theoryCards : types;
            const content = [...new Set(pool.filter(item => item.lecture === id).map(item => item.title))];
            return (
              '<li>' +
              (mixed ? '<p class="topic-label"><span class="mode-code">' + id + '</span>' + title + '</p>' : '') +
              '<p class="topic-list">' +
              content.join(' · ') +
              '</p></li>'
            );
          })
          .join('') +
        '</ul></details>')
  );
}

function bank() {
  return (
    '<header class="intro"><h1 tabindex="-1">' +
    ui.bank.title +
    '</h1></header>' +
    studyFilters() +
    '<div class="bank-tools"><label for="bank-search">' +
    ui.bank.search +
    '</label>' +
    '<input id="bank-search" type="search" autocomplete="off" placeholder="' +
    ui.bank.placeholder +
    '" value="' +
    escape(bankQuery) +
    '">' +
    '<div class="bank-controls"><p id="bank-count" aria-live="polite"></p>' +
    '<button type="button" class="button text-button" data-action="toggle-bank-items">' +
    ui.bank.openAll +
    '</button>' +
    '</div></div><div id="bank-results"></div>'
  );
}

function searchText(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(ui.locale).replaceAll('\u0111', 'd');
}

function showBankResults() {
  const selected = state.selections[state.exam];
  const included = exams[state.exam as 1 | 2].lectures.filter(([id]) => selected === 'mixed' || selected === id);
  const words = searchText(bankQuery.trim()).split(/\s+/).filter(Boolean);
  let total = 0;
  let found = 0;
  const results = included
    .map(([id, title]) => {
      const cards = theoryCards.filter(card => card.lecture === id);
      total += cards.length;
      const matches = cards.filter(card => {
        const indexed = searchText(card.title + ' ' + card.prompt);
        return words.every(word => indexed.includes(word));
      });
      found += matches.length;
      if (!matches.length) return '';
      return (
        '<section class="results bank-group" aria-labelledby="bank-' +
        id +
        '"><h2 id="bank-' +
        id +
        '">' +
        '<span class="mode-code">' +
        id +
        '</span> ' +
        title +
        '</h2><div class="answer-reviews">' +
        matches
          .map(card => {
            const position = Number(card.id.split('-')[1]);
            const seed = (Number(id.slice(1)) * 100 + position) * 2654435761;
            const problem = resolveQuestion('theory', { id: card.id, seed });
            return (
              '<details class="answer-review bank-question" data-question-id="' +
              card.id +
              '"><summary><span class="review-question"><span class="mode-code">' +
              position +
              '.</span> ' +
              escape(problem.prompt) +
              '</span></summary><div class="review-body">' +
              theorySolution(problem) +
              '</div></details>'
            );
          })
          .join('') +
        '</div></section>'
      );
    })
    .join('');
  screen.querySelector('#bank-count')!.textContent = ui.bank.shown(found, total);
  (screen.querySelector('[data-action="toggle-bank-items"]') as HTMLElement).hidden = !found;
  screen.querySelector('#bank-results')!.innerHTML = results || '<p class="empty-state">' + ui.bank.noResults + '</p>';
  updateBankToggle();
}

function updateBankToggle() {
  const toggle = screen.querySelector('[data-action="toggle-bank-items"]');
  const label = screen.querySelector('.bank-question:not([open])') ? ui.bank.openAll : ui.bank.closeAll;
  if (toggle && toggle.textContent !== label) toggle.textContent = label;
}

type ProofLike = { lecture: string; reference: string; steps: string[]; mistake?: string | undefined };

function proofSource(problem: ProofLike) {
  return (
    '<p class="task-reference">' +
    problem.lecture +
    ' · <a href="' +
    sourceFor(problem.lecture) +
    '" target="_blank" rel="noopener">' +
    escape(problem.reference) +
    '</a></p>'
  );
}

function proofSolution(problem: ProofLike) {
  return (
    '<h3>' +
    ui.proofs.model +
    '</h3><ol class="steps proof-steps">' +
    problem.steps.map(step => '<li>' + step + '</li>').join('') +
    '</ol>' +
    '<p class="proof-check"><strong>' +
    ui.proofs.commonMistake +
    '</strong> ' +
    escape(problem.mistake) +
    '</p>'
  );
}

function proofGuide() {
  const chosen = state.proofLecture;
  const filtered = proofs.filter(item => chosen === 'all' || item.lecture === chosen);
  return (
    '<header class="intro"><h1 tabindex="-1">' +
    ui.proofs.title +
    '</h1>' +
    '<p>' +
    ui.proofs.intro +
    '</p></header>' +
    '<div class="study-filters"><label>' +
    ui.proofs.lecture +
    '<select id="proof-lecture">' +
    [['all', ui.common.allLectures], ...lectures]
      .map(
        ([id, title]) =>
          '<option value="' +
          id +
          '"' +
          (chosen === id ? ' selected' : '') +
          '>' +
          (id === 'all' ? '' : id + ' · ') +
          title +
          '</option>'
      )
      .join('') +
    '</select></label></div>' +
    '<p class="task-reference">' +
    ui.proofs.count(filtered.length) +
    '</p>' +
    lectures
      .filter(([lecture]) => chosen === 'all' || chosen === lecture)
      .map(
        ([lecture, title]) =>
          '<section class="results bank-group"><h2><span class="mode-code">' +
          lecture +
          '</span> ' +
          title +
          '</h2><div class="answer-reviews">' +
          filtered
            .filter(item => item.lecture === lecture)
            .map(
              problem =>
                '<details class="answer-review"><summary><span class="review-question">' +
                escape(problem.title) +
                '</span></summary><div class="review-body"><p class="task-reference">' +
                escape(problem.method) +
                (problem.supplement ? ui.proofs.supplementary : '') +
                '</p><p class="prompt proof-prompt">' +
                problem.prompt +
                '</p>' +
                proofSolution(problem) +
                '<h3>' +
                ui.proofs.whatToShow +
                '</h3><ul class="steps">' +
                problem.criteria.map(item => '<li>' + escape(item) + '</li>').join('') +
                '</ul>' +
                proofSource(problem) +
                '</div></details>'
            )
            .join('') +
          '</div></section>'
      )
      .join('')
  );
}

function reviewProof({ problem, attempt, points, marks }: ResultEntry, index: number, resultId: string) {
  const skipped = attempt.skipped;
  const max = problem.maxPoints;
  const weights = proofWeights(max);
  const verdict = skipped
    ? ui.common.skipped + ' · ' + score({ points: 0, max })
    : points === null
      ? ui.proofs.pending + ' · ' + number(max) + ui.common.pointsShort
      : ui.proofs.selfAssessment + ' · ' + score({ points, max });
  const form =
    '<form class="proof-assessment" data-proof-assessment="' +
    index +
    '" data-result="' +
    escape(resultId) +
    '"><fieldset class="choice-field"><legend>' +
    ui.proofs.selfAssessmentTitle +
    '</legend><p>' +
    ui.proofs.selfAssessmentHint +
    '</p>' +
    '<div class="choices">' +
    (problem.criteria ?? [])
      .map(
        (criterion, i) =>
          '<label class="choice"><input type="checkbox"' +
          (marks?.[i] ? ' checked' : '') +
          '><span>' +
          escape(criterion) +
          ' <small>' +
          number(weights[i]) +
          ui.common.pointsShort +
          '</small></span></label>'
      )
      .join('') +
    '</div></fieldset><button type="submit" class="button secondary">' +
    ui.proofs.saveSelfAssessment +
    '</button>' +
    '<p class="task-reference" data-assessment-note role="status"></p></form>';
  return (
    '<details class="answer-review" data-proof-review="' +
    index +
    '"><summary><span class="review-question"><span class="mode-code">' +
    ((attempt.position ?? index) + 1) +
    '.*</span> ' +
    escape(problem.title) +
    '</span><span class="pill neutral">' +
    verdict +
    '</span></summary>' +
    '<div class="review-body"><p class="prompt">' +
    problem.prompt +
    '</p>' +
    // The proof text is user input and is always rendered as text.
    (skipped
      ? ''
      : '<p class="proof-response"><strong>' +
        ui.proofs.yourProof +
        '</strong><br>' +
        escape(attempt.answers?.[0] ?? '') +
        '</p>') +
    proofSolution(problem) +
    (skipped ? '' : form) +
    proofSource(problem) +
    '</div></details>'
  );
}

async function saveProofAssessment(form: HTMLFormElement) {
  const index = Number(form.dataset.proofAssessment);
  const checks = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].map(input => input.checked);
  const button = form.querySelector('button')!;
  button.disabled = true;
  const saved = await store.assessProof(form.dataset.result!, index, checks);
  button.disabled = false;
  if (!saved) {
    form.querySelector('[data-assessment-note]')!.textContent = ui.proofs.notSaved;
    return;
  }
  render();
  const panel = screen.querySelector<HTMLDetailsElement>('[data-proof-review="' + index + '"]');
  if (panel) {
    panel.open = true;
    panel.querySelector('[data-assessment-note]')!.textContent = ui.proofs.saved;
    panel.querySelector('button')!.focus();
  }
}

function clockDetails() {
  if (isTimed(state.kind)) {
    const seconds = remainingExamSeconds(session!.deadline!);
    return {
      title: seconds <= 0 ? ui.clock.overtime : ui.clock.remaining,
      label: state.kind === 'final' ? ui.clock.wholeFinal : ui.clock.wholeMock,
      display: formatExamTime(seconds),
      limit: (session!.deadline! - session!.startedAt!) / 1000,
      progress: Math.max(0, seconds),
      warning: seconds <= 0
    };
  }
  const seconds = duration();
  const warning = seconds > TARGET_SECONDS;
  return {
    title: ui.clock.problemTime,
    label: warning ? ui.clock.overTarget(time(seconds - TARGET_SECONDS)) : ui.clock.target(time(TARGET_SECONDS)),
    display: time(seconds),
    limit: TARGET_SECONDS,
    progress: Math.min(seconds, TARGET_SECONDS),
    warning
  };
}

function timer() {
  const { title, label, display, limit, progress } = clockDetails();
  return (
    '<div class="timer" id="timer"' +
    (isTimed(state.kind) ? ' data-exam' : '') +
    '><div class="timer-caption"><span id="timer-title">' +
    title +
    '</span><span id="target-label">' +
    label +
    '</span></div>' +
    '<strong id="time-value">' +
    display +
    '</strong><progress id="time-progress" max="' +
    limit +
    '" value="' +
    progress +
    '" aria-labelledby="timer-title"></progress></div>'
  );
}

function updateClock() {
  const remaining = document.querySelector('#exam-remaining');
  if (remaining && session?.deadline) {
    const seconds = remainingExamSeconds(session.deadline);
    const value = formatExamTime(seconds);
    remaining.classList.toggle('over', seconds <= 0);
    if (remaining.textContent !== value) remaining.textContent = value;
  }
  const timerEl = document.querySelector('#timer');
  if (!timerEl || !session || session.finished) return;
  const { title, label, display, progress, warning } = clockDetails();
  timerEl.classList.toggle('over', warning);
  const heading = document.querySelector('#timer-title')!;
  const value = document.querySelector('#time-value')!;
  const target = document.querySelector('#target-label')!;
  const bar = document.querySelector('#time-progress') as HTMLProgressElement;
  if (heading.textContent !== title) heading.textContent = title;
  if (value.textContent !== display) value.textContent = display;
  if (target.textContent !== label) target.textContent = label;
  if (bar.value !== progress) bar.value = progress;
}

function answerKey(field: Field) {
  if (field.type === 'number') return number(field.answer);
  if (field.type === 'multi') return field.answer.join(', ') || ui.common.noOption;
  if (field.type === 'single') return field.answer;
  return '';
}

function submittedAnswer(field: Field, answer: Draft['answers'][number] | undefined, skipped: boolean) {
  if (skipped) return ui.common.skipped;
  if (answer === undefined) return ui.common.answerNotSaved;
  if (answer === null || answer === '') return ui.common.noAnswer;
  if (field.type === 'number') return escape(answer);
  if (field.type === 'multi') return (answer as number[]).map(index => field.options[index]).join(', ') || ui.common.noOption;
  if (field.type === 'single') return field.options[answer as number] ?? ui.common.answerNotSaved;
  return escape(answer);
}

const statusLabels = ui.attempt.statusLabels;

function questionStatus(index: number) {
  return fieldsStatus(questionCards[index].fields as Field[], session!.drafts[index]);
}

function positionLabel(index: number, status: keyof typeof statusLabels) {
  return ui.attempt.positionLabel(
    index + 1,
    statusLabels[status],
    kindOf(state.kind, session!.plan[index]) === 'proof',
    session!.drafts[index].flagged
  );
}

function questionSheet() {
  const round = session!;
  const length = round.plan.length;
  const nav = round.plan
    .map((_, index) => {
      const status = questionStatus(index);
      return (
        '<button type="button" class="exam-position" data-position="' +
        index +
        '" data-status="' +
        status +
        '" aria-label="' +
        positionLabel(index, status) +
        '"' +
        (index === round.index ? ' aria-current="step"' : '') +
        '>' +
        (index + 1) +
        (kindOf(state.kind, round.plan[index]) === 'proof' ? '<sup aria-hidden="true">*</sup>' : '') +
        '<span aria-hidden="true"' +
        (round.drafts[index].flagged ? '' : ' hidden') +
        '>⚑</span></button>'
      );
    })
    .join('');
  const answered = round.plan.filter((_, index) => questionStatus(index) === 'complete').length;
  const submit = '<button type="button" class="button primary" data-action="finish">' + submitLabels[state.kind] + '</button>';
  return (
    '<header class="intro attempt-intro"><p class="eyebrow">' +
    headingFor(round.exam) +
    '</p><h1 tabindex="-1">' +
    modeName(state.kind) +
    '</h1>' +
    '<p>' +
    ui.attempt.intro +
    '</p>' +
    '<div class="session-toolbar"><button type="button" class="button text-button return-link" data-action="catalog">' +
    ui.attempt.backToChoice +
    '</button>' +
    '<button type="button" class="button text-button danger-text" data-action="delete-session">' +
    ui.common.deleteSession +
    '</button></div></header>' +
    '<div class="attempt-toolbar"><details class="exam-map"><summary>' +
    ui.attempt.overview +
    ' <span id="attempt-progress">' +
    answered +
    '/' +
    length +
    '</span></summary>' +
    '<nav class="exam-positions" aria-label="' +
    ui.attempt.positionsLabel +
    '">' +
    nav +
    '</nav></details>' +
    (state.kind === 'theory' ? '' : timer()) +
    submit +
    '</div>' +
    '<div class="question-stack">' +
    questionCards.map(questionCard).join('') +
    '</div>' +
    '<p class="task-reference attempt-note">' +
    ui.attempt.solutionsNote +
    '</p>'
  );
}

function questionCard(problem: ShownQuestion, index: number) {
  const round = session!;
  const kind = kindOf(state.kind, round.plan[index]);
  const draft = round.drafts[index];
  const theory = kind === 'theory';
  const category = theory ? ui.attempt.theoryQuestion : kind === 'proof' ? ui.attempt.writtenProof : ui.attempt.problem;
  const reference =
    theory || state.kind === 'final'
      ? ''
      : ' · <a href="' + sourceFor(problem.lecture) + '" target="_blank" rel="noopener">' + problem.reference + '</a>';
  const title = theory ? category : problem.title;
  return (
    '<section class="task-card" id="stavka-' +
    (index + 1) +
    '" data-question="' +
    index +
    '" data-kind="' +
    kind +
    '" aria-labelledby="question-title-' +
    index +
    '"><header class="question-header"><div><p class="eyebrow">' +
    ui.attempt.itemOf(theory ? ui.attempt.item : category, index + 1, round.plan.length) +
    '</p>' +
    '<h2 id="question-title-' +
    index +
    '" tabindex="-1">' +
    title +
    '</h2></div>' +
    '<span class="question-status" data-status="' +
    questionStatus(index) +
    '">' +
    statusLabels[questionStatus(index)] +
    '</span></header>' +
    '<p class="task-reference">' +
    problem.lecture +
    ' · ' +
    lectureTitle[problem.lecture] +
    reference +
    (isTimed(state.kind) ? ' · ' + number(problem.maxPoints ?? 2) + ui.common.pointsShort : '') +
    '</p>' +
    '<p class="prompt">' +
    (theory ? escape(problem.prompt) : problem.prompt) +
    '</p>' +
    (problem.given ? '<div class="given">' + problem.given + '</div>' : '') +
    '<form class="question-form" novalidate><div class="answer-fields">' +
    problem.fields.map((field, i) => renderField(field as Field, i, draft, index, kind)).join('') +
    '</div><p class="validation" role="status"></p><div class="actions">' +
    '<button type="button" class="button text-button flag-toggle" data-action="flag" aria-pressed="' +
    draft.flagged +
    '">' +
    ui.attempt.flag +
    '</button>' +
    (isTimed(state.kind)
      ? ''
      : '<button type="button" class="button text-button skip-action" data-action="skip">' +
        (draft.skipped ? ui.attempt.include : ui.attempt.skip) +
        '</button>') +
    '</div></form></section>'
  );
}

function updateItemStatus(index: number) {
  if (state.view !== 'question' || !session) return;
  const status = questionStatus(index);
  const button = screen.querySelector('.exam-position[data-position="' + index + '"]') as HTMLElement | null;
  if (!button) return;
  button.dataset.status = status;
  button.setAttribute('aria-label', positionLabel(index, status));
  (button.lastElementChild as HTMLElement).hidden = !session.drafts[index].flagged;
  const badge = screen.querySelector('#stavka-' + (index + 1) + ' .question-status') as HTMLElement;
  badge.dataset.status = status;
  badge.textContent = statusLabels[status];
  const progress = screen.querySelector('#attempt-progress')!;
  progress.textContent = session.plan.filter((_, i) => questionStatus(i) === 'complete').length + '/' + session.plan.length;
}

function setReadingItem(index: number) {
  if (!session) return;
  const previous = session.index;
  const started = currentDraft()!.startedAt;
  if (previous === index && started !== null) return;
  pauseClock();
  session.index = index;
  currentDraft()!.startedAt = Date.now();
  screen.querySelector('.exam-position[aria-current]')?.removeAttribute('aria-current');
  screen.querySelector('.exam-position[data-position="' + index + '"]')?.setAttribute('aria-current', 'step');
  updateClock();
  save();
}

function jumpToItem(index: number, focus = true) {
  if (state.view !== 'question') return;
  const card = screen.querySelector('#stavka-' + (index + 1));
  if (!card) return;
  (screen.querySelector('.exam-map') as HTMLDetailsElement).open = false;
  setReadingItem(index);
  card.scrollIntoView({ block: 'start' });
  jumpedScrollY = window.scrollY;
  if (focus) card.querySelector('h2')!.focus({ preventScroll: true });
}

function trackScroll() {
  if (state.view !== 'question' || !session || dialog.open || window.scrollY === jumpedScrollY) return;
  jumpedScrollY = undefined;
  const readingLine = Math.max(attemptToolbar!.getBoundingClientRect().bottom, 0) + 20;
  for (const card of screen.querySelectorAll<HTMLElement>('[data-question]')) {
    const rect = card.getBoundingClientRect();
    if (rect.bottom > readingLine && rect.top < window.innerHeight) {
      setReadingItem(Number(card.dataset.question));
      return;
    }
  }
  if (currentDraft()!.startedAt !== null) {
    pauseClock();
    save();
  }
}

function theorySolution(
  problem: { fields: Field[]; steps: string[]; lecture: string; reference: string },
  attempt?: ResultEntry['attempt']
) {
  const field = problem.fields[0] as Extract<Field, { type: 'single' }>;
  const selected = attempt?.skipped ? null : attempt?.answers?.[0];
  return (
    '<ol class="solution-options" type="A">' +
    field.options
      .map((option, index) => {
        const correct = option === field.answer;
        const picked = index === selected;
        const status =
          (correct ? '<span class="pill good">' + ui.review.correctAnswerPill + '</span>' : '') +
          (picked ? '<span class="pill ' + (correct ? 'picked' : 'neutral') + '">' + ui.review.yourAnswerPill + '</span>' : '');
        return (
          '<li' +
          (correct ? ' class="solution-correct"' : '') +
          '><div class="solution-option"><span>' +
          escape(option) +
          '</span>' +
          (status ? '<span class="solution-labels">' + status + '</span>' : '') +
          '</div></li>'
        );
      })
      .join('') +
    '</ol>' +
    (attempt && !attempt.skipped && selected == null
      ? '<p class="task-reference">' + ui.review.earlierChoiceMissing + '</p>'
      : '') +
    '<h3>' +
    ui.review.whyCorrect +
    '</h3><p class="explanation">' +
    escape(problem.steps[0]) +
    '</p>' +
    '<p class="task-reference">' +
    problem.lecture +
    ' · <a href="' +
    sourceFor(problem.lecture) +
    '" target="_blank" rel="noopener">' +
    problem.reference +
    '</a></p>'
  );
}

function reviewAnswer({ problem, attempt, points, marks }: ResultEntry, index: number, theory: boolean) {
  const max = problem.maxPoints ?? 2;
  const correct = points === max;
  const verdict = attempt.skipped
    ? ui.common.skipped
    : correct
      ? ui.common.correct
      : (points ?? 0) > 0
        ? ui.common.partiallyCorrect
        : ui.common.wrong;
  const title = theory ? escape(problem.prompt) : problem.title;
  const start =
    '<details class="answer-review"><summary><span class="review-question"><span class="mode-code">' +
    ((attempt.position ?? index) + 1) +
    '.</span> ' +
    title +
    '</span><span class="pill ' +
    (correct ? 'good' : 'neutral') +
    '">' +
    verdict +
    ' · ' +
    score({ points: points ?? 0, max }) +
    '</span></summary><div class="review-body">';
  if (theory) return start + theorySolution(problem, attempt) + '</div></details>';
  return (
    start +
    '<p class="prompt">' +
    problem.prompt +
    '</p>' +
    (problem.given ? '<div class="given">' + problem.given + '</div>' : '') +
    '<dl class="review-fields">' +
    problem.fields
      .map(
        (field, i) =>
          '<div><dt>' +
          field.label +
          '</dt><dd>' +
          ui.common.yourAnswer +
          ' <strong>' +
          submittedAnswer(field, attempt.answers?.[i], attempt.skipped) +
          '</strong></dd><dd>' +
          ui.common.correctAnswer +
          ' <strong>' +
          answerKey(field) +
          '</strong></dd>' +
          (!attempt.skipped && problem.fields.length > 1
            ? '<dd class="field-mark">' +
              (marks?.[i] === 1 ? ui.common.correct : Number(marks?.[i]) > 0 ? ui.common.partiallyCorrect : ui.common.wrong) +
              '</dd>'
            : '') +
          '</div>'
      )
      .join('') +
    '</dl>' +
    '<h3>' +
    ui.common.stepByStep +
    '</h3><ol class="steps">' +
    problem.steps.map(step => '<li>' + step + '</li>').join('') +
    '</ol>' +
    '<p class="task-reference">' +
    problem.lecture +
    ' · <a href="' +
    sourceFor(problem.lecture) +
    '" target="_blank" rel="noopener">' +
    problem.reference +
    '</a></p></div></details>'
  );
}

const modeNames: Record<SessionKind, string> = ui.modeNames;
const modeName = (kind: string) => (kind === 'proof' ? ui.proofsMode : modeNames[kind as SessionKind]);
const percent = ({ points, max, pending }: { points: number; max: number; pending?: number | undefined }) =>
  max && !pending ? ui.common.percentOf(number((100 * points) / max)) : '—';
const score = ({ points, max }: { points: number; max: number }) => (max ? number(points) + ' / ' + number(max) : '—');
const resultDuration = (result: SessionResult) => result.elapsedSeconds ?? resultTotals(result.entries).seconds;
const sessionStatus = (result: SessionResult) =>
  result.timedOut ? ui.summary.timedOut : result.entries.length < result.planned ? ui.summary.endedEarly : ui.summary.finished;

function metrics(items: Array<[string, string | number]>) {
  return (
    '<dl class="metrics">' +
    items.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') +
    '</dl>'
  );
}

type KindEntry = ResultEntry & { kind: ResultEntry['kind'] };

function groupResults(entries: KindEntry[], groupKey: (entry: KindEntry) => string) {
  const groups = new Map<string, KindEntry[]>();
  for (const entry of entries) {
    const key = groupKey(entry);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }
  return [...groups].map(([id, group]) => ({ id, entries: group, total: resultTotals(group) }));
}

function summary(result: SessionResult, historical = false) {
  const { kind, exam, scope, planned } = result;
  const entries = result.entries.map(item => ({ ...item, kind: kindOf(kind, item) as ResultEntry['kind'] }));
  const mixed = isTimed(kind) || kind === 'retry';
  const total = resultTotals(entries);
  const rows = groupResults(entries, ({ kind: itemKind, problem }) => (itemKind === 'theory' ? problem.lecture : problem.id))
    .map(row => ({
      ...row,
      priority: row.total.pending
        ? 3
        : row.total.points < row.total.max
          ? 2
          : Number(
              !isTimed(kind) &&
                row.entries[0].kind === 'problems' &&
                row.entries.some(({ attempt }) => attempt.seconds > TARGET_SECONDS)
            )
    }))
    .sort((a, b) => b.priority - a.priority);
  const flags = ui.summary.flags;
  const scoreKinds = kind === 'final' ? ['problems', 'theory', 'proof'] : ['problems', 'theory'];
  const scoresByKind =
    mixed && entries.length
      ? '<ul class="outcomes">' +
        scoreKinds
          .map(mode => {
            const subtotal = resultTotals(entries.filter(item => item.kind === mode));
            const pending = subtotal.pending ? ' · ' + ui.summary.pendingCount(subtotal.pending) : '';
            return '<li>' + modeName(mode) + ' <strong>' + score(subtotal) + '</strong>' + pending + '</li>';
          })
          .join('') +
        '</ul>'
      : '';
  const groupTitle = mixed ? ui.summary.groupByTopic : kind === 'theory' ? ui.summary.groupByLecture : ui.summary.groupByType;
  const countLabel = isTimed(kind)
    ? ui.summary.withAnswer
    : (
        {
          retry: ui.summary.processedItems,
          theory: ui.summary.processedQuestions,
          problems: ui.summary.processedProblems
        } as Record<string, string>
      )[kind];
  const pendingNote = total.pending
    ? '<p class="task-reference">' + ui.summary.pendingProofPoints(number(total.pendingMax!)) + '</p>'
    : '';
  const reaction = historical ? '' : resultReaction(result.id, total);

  return (
    '<header class="intro"><p class="eyebrow">' +
    modeName(kind) +
    ' · ' +
    headingFor(exam) +
    '</p><h1 tabindex="-1">' +
    ui.summary.title +
    '</h1><p>' +
    (mixed ? '' : nameFor(scope) + ' · ') +
    sessionStatus(result) +
    '</p></header>' +
    metrics([
      [total.pending ? ui.summary.pointsSoFar : ui.summary.points, score(total)],
      [countLabel, (isTimed(kind) ? total.count - total.skipped : total.count) + '/' + planned],
      [ui.summary.successRate, percent(total)],
      [ui.summary.totalTime, time(resultDuration(result))]
    ]) +
    scoresByKind +
    pendingNote +
    reaction +
    (rows.length
      ? '<section class="results"><h2>' +
        groupTitle +
        '</h2>' +
        '<ul class="result-list">' +
        rows
          .map(({ id, entries: group, total: groupTotal, priority }) => {
            const { problem, kind: itemKind } = group[0];
            const theory = itemKind === 'theory';
            const { lecture, title } = problem;
            const missed = [
              ...new Set(
                group.filter(item => item.points !== null && item.points < item.problem.maxPoints).map(item => item.problem.title)
              )
            ];
            const next =
              itemKind === 'proof'
                ? '<button type="button" class="button text-button" data-proof-lecture="' +
                  lecture +
                  '">' +
                  ui.summary.proofGuide +
                  '</button>'
                : '<button type="button" class="button text-button" data-repeat="' +
                  id +
                  '" data-exam="' +
                  (lecture <= 'P06' ? 1 : 2) +
                  '" data-kind="' +
                  itemKind +
                  '">' +
                  (theory ? ui.summary.practiceLecture : ui.summary.practiceType) +
                  '</button>';
            return (
              '<li><div><p class="result-name"><span class="mode-code">' +
              lecture +
              '</span><strong>' +
              (theory ? lectureTitle[lecture] : title) +
              '</strong></p><p>' +
              (groupTotal.max ? score(groupTotal) + ui.common.pointsShort + ' · ' : '') +
              time(groupTotal.seconds) +
              '</p>' +
              (theory && missed.length ? '<p>' + ui.summary.toRepeat + ' · ' + missed.map(escape).join(', ') + '</p>' : '') +
              '</div>' +
              '<div class="result-action"><span class="pill ' +
              (priority ? 'neutral' : 'good') +
              '">' +
              flags[priority] +
              '</span>' +
              (priority ? next : '') +
              '</div></li>'
            );
          })
          .join('') +
        '</ul></section>'
      : '<p class="empty-state">' + ui.summary.noProcessedItems + '</p>') +
    (entries.length
      ? '<section class="results"><h2>' +
        ui.summary.reviewTitle +
        '</h2><div class="answer-reviews">' +
        entries
          .map((entry, index) =>
            entry.kind === 'proof' ? reviewProof(entry, index, result.id) : reviewAnswer(entry, index, entry.kind === 'theory')
          )
          .join('') +
        '</div></section>'
      : '') +
    '<div class="summary-actions">' +
    (historical
      ? ''
      : '<button type="button" class="button primary" data-action="catalog">' + ui.common.chooseNewPractice + '</button>') +
    '<button type="button" class="button ' +
    (historical ? 'primary' : 'secondary') +
    '" data-action="stats">' +
    (historical ? ui.summary.backToStatistics : ui.common.statistics) +
    '</button></div>'
  );
}

const resultDate = new Intl.DateTimeFormat(ui.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Zagreb' });

function breakdown(
  title: string,
  rows: Array<{ id: string; entries: KindEntry[]; total: Totals }>,
  labelFor: (row: { id: string; entries: KindEntry[] }) => string
) {
  return (
    '<section class="results"><h2>' +
    title +
    '</h2><div class="table-scroll" role="region" aria-label="' +
    title +
    '" tabindex="0"><table class="data-table stats-table"><thead><tr>' +
    ui.stats.headers.map(label => '<th scope="col">' + label + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows
      .map(row => {
        const { total } = row;
        return (
          '<tr><th scope="row">' +
          labelFor(row) +
          '</th><td>' +
          total.count +
          '</td><td>' +
          score(total) +
          (total.pending ? '<span class="topic-mode">' + ui.summary.pendingCount(total.pending) + '</span>' : '') +
          '</td><td>' +
          percent(total) +
          '</td><td>' +
          time(Math.round(total.seconds / total.count)) +
          '</td></tr>'
        );
      })
      .join('') +
    '</tbody></table></div></section>'
  );
}

/** Downloads every saved session (not only the filtered ones) as a CSV file. */
function exportStatistics() {
  const csv = statisticsCsv(savedResults(), {
    session: kind => modeNames[kind],
    exam: exam => exams[exam as 1 | 2 | 3]?.title ?? '',
    scope: nameFor
  });
  downloadCsv(csv);
}

function statistics() {
  const all = savedResults();
  const history = all.filter(
    ({ exam, kind }) =>
      (state.statsExam === 'all' || exam === Number(state.statsExam)) && (state.statsKind === 'all' || kind === state.statsKind)
  );
  const options = (values: Array<[string, string]>, current: string) =>
    values
      .map(
        ([value, label]) => '<option value="' + value + '"' + (current === value ? ' selected' : '') + '>' + label + '</option>'
      )
      .join('');
  const filters =
    '<div class="study-filters stats-filters" role="group" aria-label="' +
    ui.stats.filtersLabel +
    '">' +
    '<label>' +
    ui.common.material +
    '<select id="stats-exam">' +
    options(
      [['all', ui.stats.allMaterial], ...Object.entries(exams).map(([id, exam]): [string, string] => [id, exam.title])],
      state.statsExam
    ) +
    '</select></label><label>' +
    ui.stats.sessionKind +
    '<select id="stats-kind">' +
    options([['all', ui.stats.allSessions], ...(Object.entries(modeNames) as Array<[string, string]>)], state.statsKind) +
    '</select></label></div>';
  const retry =
    '<section class="launch retry-card" aria-label="' +
    ui.stats.retryLabel +
    '">' +
    '<p>' +
    ui.stats.retryText +
    '</p>' +
    '<button class="button secondary" type="button" data-action="retry">' +
    ui.modeNames.retry +
    '</button></section>';
  const intro =
    '<header class="intro"><h1 tabindex="-1">' +
    ui.common.statistics +
    '</h1>' +
    '<p>' +
    ui.stats.intro +
    '</p></header>' +
    retry +
    filters +
    (all.length
      ? '<p class="stats-export"><button class="button secondary" type="button" data-action="export-csv">' +
        ui.csv.button +
        '</button></p>'
      : '');
  if (!history.length) {
    return intro + '<p class="empty-state">' + (all.length ? ui.stats.noMatchingSessions : ui.stats.noSessions) + '</p>';
  }

  const entries = history.flatMap(({ kind, entries: items }) =>
    items.map(item => ({ ...item, kind: kindOf(kind, item) as ResultEntry['kind'] }))
  );
  const total = resultTotals(entries);
  const byLecture = groupResults(entries, ({ problem }) => problem.lecture).sort((a, b) => a.id.localeCompare(b.id));
  const byTopic = groupResults(
    entries,
    ({ kind, problem }) => kind + '|' + problem.lecture + '|' + (kind === 'theory' ? problem.title : problem.id)
  ).sort(
    (a, b) =>
      (a.total.max ? a.total.points / a.total.max : 2) - (b.total.max ? b.total.points / b.total.max : 2) ||
      b.total.count - a.total.count
  );
  const modeLabel = (kind: string) =>
    (({ theory: ui.stats.theoryQuiz, problems: ui.stats.problemPractice }) as Record<string, string>)[kind] ?? modeName(kind);

  return (
    intro +
    metrics([
      [ui.stats.savedSessions, history.length],
      [ui.stats.processedItems, total.count],
      [total.pending ? ui.stats.gradedPoints : ui.summary.points, score(total)],
      [ui.summary.successRate, percent(total)],
      [ui.summary.totalTime, time(history.reduce((sum, result) => sum + resultDuration(result), 0))],
      [ui.stats.averagePerItem, time(Math.round(total.seconds / total.count))]
    ]) +
    '<ul class="outcomes"><li>' +
    ui.common.correct +
    ' <strong>' +
    total.correct +
    '</strong></li><li>' +
    ui.common.partiallyCorrect +
    ' <strong>' +
    total.partial +
    '</strong></li><li>' +
    ui.common.wrong +
    ' <strong>' +
    total.wrong +
    '</strong></li><li>' +
    ui.common.skipped +
    ' <strong>' +
    total.skipped +
    '</strong></li>' +
    (total.pending ? '<li>' + ui.stats.pendingAssessment + ' <strong>' + total.pending + '</strong></li>' : '') +
    '</ul>' +
    breakdown(ui.stats.byLecture, byLecture, ({ id }) => '<span class="mode-code">' + id + '</span> ' + lectureTitle[id]) +
    breakdown(ui.stats.byTopic, byTopic, ({ entries: group }) => {
      const { kind, problem } = group[0];
      return (
        '<span class="mode-code">' +
        problem.lecture +
        '</span> ' +
        escape(problem.title) +
        '<span class="topic-mode">' +
        modeName(kind) +
        '</span>'
      );
    }) +
    '<section class="results"><h2>' +
    ui.stats.history +
    '</h2><ul class="result-list">' +
    history
      .map(result => {
        const totals = resultTotals(result.entries);
        const title =
          modeLabel(result.kind) + (['theory', 'problems'].includes(result.kind) ? ' · ' + nameFor(result.scope) : '');
        return (
          '<li><div><p class="result-name"><strong>' +
          title +
          '</strong></p>' +
          '<p>' +
          (result.finishedAt ? resultDate.format(result.finishedAt) : ui.stats.earlierSession) +
          ' · ' +
          exams[result.exam as 1 | 2 | 3].title +
          '</p><p>' +
          score(totals) +
          ui.common.pointsShort +
          ' · ' +
          (isTimed(result.kind)
            ? ui.stats.withAnswerCount(totals.count - totals.skipped, result.planned)
            : ui.stats.processedCount(totals.count, result.planned)) +
          ' · ' +
          time(resultDuration(result)) +
          (totals.pending ? ui.stats.selfAssessmentInProgress : '') +
          (result.timedOut || totals.count < result.planned ? ' · ' + sessionStatus(result) : '') +
          '</p></div><div class="result-action">' +
          '<button type="button" class="button secondary" data-review="' +
          escape(result.id) +
          '">' +
          ui.stats.openSummary +
          '</button>' +
          '<button type="button" class="button text-button danger-text" data-delete-result="' +
          escape(result.id) +
          '">' +
          ui.common.deleteResult +
          '</button></div></li>'
        );
      })
      .join('') +
    '</ul></section>'
  );
}

function bindEvents() {
  kindButtons.addEventListener('click', event => {
    const next = (event.target as Element).closest<HTMLElement>('[data-kind]')?.dataset.kind as SessionKind | undefined;
    if (!next) return;
    if (state.view === 'question') pauseClock();
    state.kind = next;
    session = state.sessions[next];
    state.view = 'catalog';
    save();
    render(true);
  });

  statsButton.addEventListener('click', () => openView('stats'));
  themeToggle.addEventListener('click', () => {
    state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    save();
  });
  systemTheme.addEventListener('change', () => {
    if (!state.theme) applyTheme();
  });
  dialog.addEventListener('close', () => {
    const action = confirmAction;
    confirmAction = null;
    if (dialog.returnValue === 'confirm') action?.();
  });
  for (const [view, link] of studyLinks) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (view === 'lectures' && state.view === view) history.replaceState(null, '', routes[view]);
      openView(view as View);
    });
  }
  window.addEventListener('hashchange', () => {
    const practice = practiceAt(location.hash);
    if (practice) return openPractice(practice);
    const view = routeForHash();
    if (view && state.view !== view) openView(view as View);
    else if (view === 'lectures') render(true);
  });

  screen.addEventListener('click', event => {
    const button = (event.target as Element).closest('button');
    if (!(event.target as Element).closest('.exam-map')) {
      const map = screen.querySelector<HTMLDetailsElement>('.exam-map[open]');
      if (map) map.open = false;
    }
    if (!button) return;
    const data = button.dataset;
    if (data.position !== undefined) return jumpToItem(Number(data.position));
    if (data.repeat) return start(data.repeat, data.kind as SessionKind, Number(data.exam));
    if (data.proofLecture) {
      state.proofLecture = data.proofLecture;
      return openView('proofs');
    }
    if (data.review) {
      state.reviewId = data.review;
      return openView('history-detail');
    }
    if (data.deleteResult) return deleteResult(data.deleteResult);
    const action = data.action;
    if (action === 'toggle-bank-items') {
      const open = Boolean(screen.querySelector('.bank-question:not([open])'));
      for (const details of screen.querySelectorAll<HTMLDetailsElement>('.bank-question')) details.open = open;
      updateBankToggle();
      return;
    }
    if (action === 'start') {
      const input = screen.querySelector<HTMLInputElement>('#exam-minutes');
      if (input && !input.reportValidity()) return;
      if (input) state.examMinutes = input.valueAsNumber;
      return state.kind === 'final' ? start('mixed', 'final', 3) : start();
    }
    if (action === 'retry') {
      if (['1', '2'].includes(state.statsExam)) state.exam = Number(state.statsExam);
      state.kind = 'retry';
      session = state.sessions.retry;
      return openView('catalog');
    }
    if ((action === 'flag' || action === 'skip') && session) {
      const index = Number(button.closest<HTMLElement>('[data-question]')!.dataset.question);
      const draft = session.drafts[index];
      if (action === 'flag') {
        draft.flagged = !draft.flagged;
        button.setAttribute('aria-pressed', String(draft.flagged));
      } else {
        draft.skipped = !draft.skipped;
        button.textContent = draft.skipped ? ui.attempt.include : ui.attempt.skip;
        const card = button.closest('[data-question]')!;
        if (draft.skipped) {
          card.querySelector('.validation')!.textContent = '';
          card.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
        }
      }
      updateItemStatus(index);
      save();
      return;
    }
    if (action === 'catalog') return openView('catalog');
    if (action === 'resume') return openView('question');
    if (action === 'finish') return finish();
    if (action === 'delete-session') return deleteSession();
    if (action === 'stats') return openView('stats');
    if (action === 'export-csv') return exportStatistics();
  });
  screen.addEventListener(
    'toggle',
    event => {
      if ((event.target as Element).matches('.bank-question')) updateBankToggle();
    },
    true
  );

  screen.addEventListener('change', event => {
    const target = event.target as HTMLInputElement;
    if (target.id === 'exam-select' || target.id === 'lecture-select') {
      const inputId = target.id;
      if (inputId === 'exam-select') state.exam = Number(target.value);
      else state.selections[state.exam] = target.value;
      save();
      render();
      screen.querySelector<HTMLElement>('#' + inputId)?.focus({ preventScroll: true });
    } else if (target.id === 'stats-exam' || target.id === 'stats-kind') {
      state[target.id === 'stats-exam' ? 'statsExam' : 'statsKind'] = target.value;
      save();
      render();
      screen.querySelector<HTMLElement>('#' + target.id)?.focus({ preventScroll: true });
    } else if (['mock-length', 'final-length', 'proof-lecture', 'problem-count'].includes(target.id)) {
      const fieldFor: Record<string, 'mockLength' | 'finalLength' | 'proofLecture' | 'problemCount'> = {
        'mock-length': 'mockLength',
        'final-length': 'finalLength',
        'proof-lecture': 'proofLecture',
        'problem-count': 'problemCount'
      };
      const field = fieldFor[target.id];
      if (field === 'proofLecture') state.proofLecture = target.value;
      else state[field] = Number(target.value);
      save();
      render();
      screen.querySelector<HTMLElement>('#' + target.id)?.focus({ preventScroll: true });
    } else if (target.id === 'exam-minutes' && isExamDuration(target.valueAsNumber)) {
      state.examMinutes = target.valueAsNumber;
      save();
    } else if (target.matches('[data-theory-length]')) {
      state.theoryLength = Number(target.value);
      save();
    }
  });

  screen.addEventListener('input', event => {
    const target = event.target as HTMLInputElement;
    if (target.id === 'bank-search') {
      bankQuery = target.value;
      showBankResults();
      return;
    }
    const card = target.closest<HTMLElement>('[data-question]');
    if (!card || !target.matches('[data-index]') || !session) return;
    const question = Number(card.dataset.question);
    const draft = session.drafts[question];
    draft.skipped = false;
    delete draft.legacyGrade;

    readAnswer(target, card, draft);
    const skip = card.querySelector('[data-action="skip"]');
    if (skip) skip.textContent = ui.attempt.skip;
    card.querySelector('.validation')!.textContent = '';
    target.removeAttribute('aria-invalid');
    updateItemStatus(question);
    save();
  });

  screen.addEventListener('focusin', event => {
    const card = (event.target as Element).closest<HTMLElement>('[data-question]');
    if (card) setReadingItem(Number(card.dataset.question));
  });

  screen.addEventListener('submit', event => {
    const form = event.target as HTMLFormElement;
    if (form.matches('[data-proof-assessment]')) {
      event.preventDefault();
      void saveProofAssessment(form);
    } else if (form.matches('.question-form')) event.preventDefault();
  });

  window.addEventListener(
    'scroll',
    () => {
      if (state.view !== 'question' || readingFrame) return;
      readingFrame = requestAnimationFrame(() => {
        readingFrame = undefined;
        trackScroll();
      });
    },
    { passive: true }
  );

  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || dialog.open) return;
    const map = screen.querySelector<HTMLDetailsElement>('.exam-map[open]');
    if (map) {
      map.open = false;
      map.querySelector('summary')!.focus();
    }
  });
}

export async function startApp(studyStore: StudyStore) {
  store = studyStore;
  screen = document.querySelector('#screen')!;
  siteHeader = document.querySelector('.site-header')!;
  kindButtons = document.querySelector('.tabs')!;
  statsButton = document.querySelector('#stats-tab')!;
  themeToggle = document.querySelector('#theme-toggle')!;
  dialog = document.querySelector('#confirm-dialog')!;
  storageNote = document.querySelector('#storage-note')!;
  studyLinks = Object.keys(routes).map(view => [view, document.querySelector<HTMLElement>('#' + view + '-tab')!]);
  stickyControls.observe(siteHeader);

  state = await store.boot();
  session = state.sessions[state.kind];
  store.connect({ rerender: () => render(), storageError, state: () => state });
  bindEvents();
  applyTheme();
  const startingView = routeForHash();
  const startingPractice = practiceAt(location.hash);
  if (startingPractice) openPractice(startingPractice);
  else if (startingView && state.view !== startingView) openView(startingView as View);
  else render();
  if (startingView === 'lectures' && lectureAt(location.hash)) {
    screen.querySelector(location.hash)?.scrollIntoView();
  }
  setInterval(updateClock, 250);
}
