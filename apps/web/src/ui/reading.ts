/** Reading position inside a running attempt: which item the clock counts for, jumping, and number-field errors. */
import { ui } from '@lang/ui.ts';
import { app, currentDraft, finish, openView, pauseClock, save, touch } from './store.ts';

const screen = () => document.querySelector<HTMLElement>('#screen')!;
let jumpedScrollY: number | undefined;
let frame: number | undefined;

export function setReadingItem(index: number) {
  const { session } = app;
  if (!session) return;
  if (session.index === index && currentDraft()!.startedAt !== null) return;
  pauseClock();
  session.index = index;
  currentDraft()!.startedAt = Date.now();
  touch();
  save();
}

export function jumpToItem(index: number, focus = true) {
  if (app.state.view !== 'question') return;
  const card = screen().querySelector('#stavka-' + (index + 1));
  if (!card) return;
  const map = screen().querySelector<HTMLDetailsElement>('.exam-map');
  if (map) map.open = false;
  setReadingItem(index);
  card.scrollIntoView({ block: 'start' });
  jumpedScrollY = window.scrollY;
  if (focus) card.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
}

export function showInvalidNumber(index: number, invalid: number, message = ui.invalidNumber) {
  if (app.state.view !== 'question') openView('question');
  if (app.state.view !== 'question') return;
  app.invalid = { [index]: message };
  touch();
  jumpToItem(index);
  const input = screen().querySelector<HTMLElement>('#stavka-' + (index + 1) + ' [data-index="' + invalid + '"]');
  input?.setAttribute('aria-invalid', 'true');
  input?.focus({ preventScroll: true });
}

export const submitSession = () => finish(showInvalidNumber);

function trackScroll() {
  const { state, session } = app;
  const dialog = document.querySelector<HTMLDialogElement>('#confirm-dialog')!;
  if (state.view !== 'question' || !session || dialog.open || window.scrollY === jumpedScrollY) return;
  jumpedScrollY = undefined;
  const toolbar = screen().querySelector('.attempt-toolbar');
  const readingLine = Math.max(toolbar?.getBoundingClientRect().bottom ?? 0, 0) + 20;
  for (const card of screen().querySelectorAll<HTMLElement>('[data-question]')) {
    const rect = card.getBoundingClientRect();
    if (rect.bottom > readingLine && rect.top < window.innerHeight) return setReadingItem(Number(card.dataset.question));
  }
  if (currentDraft()!.startedAt !== null) {
    pauseClock();
    save();
  }
}

export function bindReading() {
  window.addEventListener(
    'scroll',
    () => {
      if (app.state.view !== 'question' || frame) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        trackScroll();
      });
    },
    { passive: true }
  );
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector<HTMLDialogElement>('#confirm-dialog')!.open) return;
    const map = screen().querySelector<HTMLDetailsElement>('.exam-map[open]');
    if (map) {
      map.open = false;
      map.querySelector('summary')!.focus();
    }
  });
}

/** After a redraw the jump position is stale. */
export const forgetJump = () => (jumpedScrollY = undefined);
