/** Root component: picks the view for the saved state and keeps the static shell (navbar, hash, focus) in step. */
import { useLayoutEffect, useState } from 'preact/hooks';
import { practiceAt } from '@nasp/study-core/v21/practice.mjs';
import { lectureAt } from '@nasp/study-core/v21/lecture-guide.mjs';
import type { SessionKind } from '@nasp/study-core';
import { moveMascot } from '../app/season.ts';
import { syncThemeColor } from '../app/preferences.ts';
import type { StudyStore, View } from '../app/types.ts';
import {
  app,
  bindDialog,
  leaveWelcome,
  navigate,
  openPractice,
  openView,
  pauseClock,
  save,
  savedResults,
  selectKind,
  storageError,
  subscribe
} from './store.ts';
import { Ready } from './ready.tsx';
import { QuestionSheet } from './question.tsx';
import { CurrentSummary, Statistics, Summary } from './results.tsx';
import { Advent, Bank, Lectures, Proofs, Welcome } from './content.tsx';
import { bindReading, forgetJump, jumpToItem } from './reading.ts';

const routes: Record<string, string> = { lectures: '#predavanja', bank: '#banka-pitanja', proofs: '#dokazi', advent: '#advent' };
const $ = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;

function routeForHash(): string | undefined {
  if (lectureAt(location.hash)) return 'lectures';
  return Object.keys(routes).find(view => routes[view] === location.hash);
}

function Current() {
  const { state, session } = app;
  const reviewed = state.view === 'history-detail' ? savedResults().find(result => result.id === state.reviewId) : undefined;
  if (state.view === 'history-detail' && !reviewed) {
    state.reviewId = null;
    state.view = 'stats';
  }
  if (app.welcome) return <Welcome />;
  if (state.view === 'question' && session && !session.finished) return <QuestionSheet />;
  if (state.view === 'summary' && session?.finished) return <CurrentSummary />;
  if (reviewed) return <Summary result={reviewed} historical />;
  if (state.view === 'stats') return <Statistics />;
  if (state.view === 'bank') return <Bank />;
  if (state.view === 'proofs') return <Proofs />;
  if (state.view === 'lectures') return <Lectures />;
  if (state.view === 'advent') return <Advent />;
  if (state.view === 'question' || state.view === 'summary') state.view = 'catalog';
  return <Ready />;
}

const stickyControls = new ResizeObserver(syncScrollOffsets);
function syncScrollOffsets() {
  const styles = document.documentElement.style;
  styles.setProperty('--site-header-height', $<HTMLElement>('.site-header').offsetHeight + 'px');
  styles.setProperty(
    '--attempt-toolbar-height',
    (document.querySelector<HTMLElement>('.attempt-toolbar')?.offsetHeight ?? 0) + 'px'
  );
}

/** Navbar selection, address bar, scroll offsets and focus after a page change. */
function afterNavigate() {
  const { state } = app;
  const tabs = $('.tabs');
  const screen = $<HTMLElement>('#screen');
  for (const button of tabs.querySelectorAll<HTMLElement>('[data-kind]'))
    button.setAttribute(
      'aria-pressed',
      String((state.view === 'catalog' || state.view === 'question') && button.dataset.kind === state.kind)
    );
  $('#stats-tab').setAttribute(
    'aria-pressed',
    String(
      ['stats', 'summary', 'history-detail'].includes(state.view) ||
        (state.kind === 'retry' && ['catalog', 'question'].includes(state.view))
    )
  );
  for (const view of Object.keys(routes)) {
    const link = $('#' + view + '-tab');
    if (state.view === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const viewRoute = routes[state.view];
  if (viewRoute && routeForHash() !== state.view) history.replaceState(null, '', viewRoute);
  else if (!viewRoute) {
    const practice = practiceAt(location.hash);
    const matching =
      practice &&
      state.view === 'catalog' &&
      state.kind === practice.kind &&
      state.exam === practice.exam &&
      state.selections[state.exam] === practice.scope;
    if (routeForHash() || (practice && !matching)) history.replaceState(null, '', location.pathname + location.search);
  }
  screen.dataset.kind = state.kind;
  screen.dataset.view = state.view;
  forgetJump();
  if (app.welcome) {
    for (const tab of tabs.querySelectorAll('[aria-pressed]')) tab.setAttribute('aria-pressed', 'false');
    for (const tab of tabs.querySelectorAll('[aria-current]')) tab.removeAttribute('aria-current');
    history.replaceState(null, '', location.pathname + location.search);
  }
  stickyControls.disconnect();
  stickyControls.observe($('.site-header'));
  const toolbar = document.querySelector('.attempt-toolbar');
  if (toolbar) stickyControls.observe(toolbar);
  syncScrollOffsets();
  moveMascot();
  if (app.welcome) return;
  if (state.view === 'question' && app.session && app.session.index > 0) return jumpToItem(app.session.index, app.focus);
  if (!app.focus) return;
  const target = state.view === 'lectures' && lectureAt(location.hash) ? location.hash : 'h1';
  const heading = screen.querySelector<HTMLElement>(target);
  if (target === 'h1') window.scrollTo({ top: 0 });
  else heading?.scrollIntoView({ block: 'start' });
  heading?.focus({ preventScroll: true });
}

export function App() {
  const [, redraw] = useState(0);
  // Subscribed during the first commit, so a change made right after mounting is not missed.
  useLayoutEffect(() => subscribe(() => redraw(n => n + 1)), []);
  useLayoutEffect(() => {
    if (!app.navigated) return;
    app.navigated = false;
    afterNavigate();
  });
  return <Current />;
}

const systemTheme = matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
  const dark = app.state.theme ? app.state.theme === 'dark' : systemTheme.matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme-toggle').setAttribute('aria-pressed', String(dark));
  syncThemeColor();
}

/** Clicks on the static navbar, the theme switch and the address bar. */
export function bindShell() {
  bindDialog();
  bindReading();
  const tabs = $('.tabs');
  tabs.addEventListener('click', leaveWelcome, true);
  tabs.addEventListener('click', event => {
    const next = (event.target as Element).closest<HTMLElement>('[data-kind]')?.dataset.kind as SessionKind | undefined;
    if (next) selectKind(next);
  });
  $('#stats-tab').addEventListener('click', () => openView('stats'));
  $('#theme-toggle').addEventListener('click', () => {
    app.state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    save();
  });
  systemTheme.addEventListener('change', () => {
    if (!app.state.theme) applyTheme();
  });
  for (const view of Object.keys(routes)) {
    $('#' + view + '-tab').addEventListener('click', (event: Event) => {
      const { ctrlKey, metaKey, shiftKey, altKey } = event as MouseEvent;
      if (ctrlKey || metaKey || shiftKey || altKey) return;
      event.preventDefault();
      if (view === 'lectures' && app.state.view === view) history.replaceState(null, '', routes[view]);
      openView(view as View);
    });
  }
  $('#home-button').addEventListener('click', () => {
    if (app.state.view === 'question') pauseClock();
    app.welcome = true;
    navigate(true);
  });
  window.addEventListener('hashchange', () => {
    const practice = practiceAt(location.hash);
    if (practice) return openPractice(practice);
    const view = routeForHash();
    if (view && app.state.view !== view) openView(view as View);
    else if (view === 'lectures') navigate(true);
  });
  // A click outside the position map closes it.
  $('#screen').addEventListener('click', event => {
    if ((event.target as Element).closest('.exam-map')) return;
    const map = document.querySelector<HTMLDetailsElement>('.exam-map[open]');
    if (map) map.open = false;
  });
}

export async function boot(store: StudyStore) {
  app.store = store;
  app.invalid = {};
  app.bankQuery = '';
  app.welcome = false;
  app.busy = false;
  app.version = 0;
  app.state = await store.boot();
  app.session = app.state.sessions[app.state.kind];
  store.connect({ rerender: () => navigate(), storageError, state: () => app.state });
  bindShell();
  applyTheme();
  const startingView = routeForHash();
  const startingPractice = practiceAt(location.hash);
  try {
    app.welcome = !sessionStorage.getItem('nasp-welcomed') && !startingView && !startingPractice;
  } catch {
    // No session storage: skip the welcome page.
  }
}

export { openPractice, openView, routeForHash };
