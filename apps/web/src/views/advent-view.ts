/**
 * The NASP Advent house, ported from v21 `advent.mjs`. Markup, snow, characters, door timing and focus
 * return are unchanged; progress, the task and the answer check go through an AdventStore that keeps
 * the tick marks in this browser.
 */
import { escape, readAnswer, renderField } from '@nasp/study-core/v21/answer-fields.mjs';
import { blankAnswer, fieldsStatus } from '@nasp/study-core/v21/exam.mjs';
import type { Draft, Field } from '@nasp/study-core';
import type { AdventStore, AdventTaskView } from '../app/types.ts';

const adventDays = 24;
const doorOpeningTime = 500;
const dateInZagreb = new Intl.DateTimeFormat('hr-HR', { timeZone: 'Europe/Zagreb', month: 'numeric', day: 'numeric' });
const snowflakes = Array.from({ length: 32 }, (_, index) => {
  const duration = 8 + ((index * 7) % 12);
  const offset = ((index * 1.7) % duration).toFixed(2);
  const position = (index * 43 + 3) % 100;
  const size = 2 + (index % 4);
  const drift = ((index * 17) % 81) - 40;
  return `<span class="advent-flake" style="--flake-x:${position}%;--flake-size:${size}px;--flake-drift:${drift}px;--flake-time:${duration}s;--flake-delay:-${offset}s"></span>`;
}).join('');

type AdventDraft = Pick<Draft, 'answers' | 'checkedFields'> & { attempted: boolean; steps: string[] | null };
const drafts = new Map<number, AdventDraft>();

export function decemberDay(): number {
  const date = dateInZagreb.formatToParts();
  const month = Number(date.find(part => part.type === 'month')!.value);
  const day = Number(date.find(part => part.type === 'day')!.value);
  return month === 12 && day <= adventDays ? day : 0;
}

function windowLabel(day: number, today: boolean, solved: boolean) {
  return day + '. prosinca' + (today ? ', danas' : '') + (solved ? ', riješeno' : '');
}

function windowMarkup(day: number, today: boolean) {
  return `<button type="button" class="advent-window" data-advent-day="${day}"${today ? ' aria-current="date"' : ''}
      aria-label="${windowLabel(day, today, false)}" aria-haspopup="dialog">
      <span class="advent-window-number" aria-hidden="true">${day}</span>
      <span class="advent-window-tick" aria-hidden="true">✓</span>
    </button>`;
}

/** The house before progress is known; `mountAdvent` fills in ticks and the counter. */
export function adventHouseMarkup(): string {
  const today = decemberDay();
  return `<article class="advent-landscape">
    <div class="advent-snowfall" aria-hidden="true">${snowflakes}</div>
    <header class="advent-header">
      <div>
        <h1 tabindex="-1">NASP Adventska kućica</h1>
        <p>Otvori prozor i riješi zadatak iza vrata.</p>
      </div>
      <div class="advent-progress">
        <p><strong data-advent-count>0 / ${adventDays}</strong> riješeno</p>
        <progress value="0" max="${adventDays}" aria-label="Riješeni adventski zadaci"></progress>
        ${today ? `<span class="advent-today">Danas je ${today}. prosinca</span>` : ''}
      </div>
    </header>
    <div class="advent-stage">
      <div class="advent-house">
        <div class="advent-roof" aria-hidden="true"></div>
        <div class="advent-wall">
          <div class="advent-facade" role="group" aria-label="Adventski kalendar">
            ${Array.from({ length: adventDays }, (_, index) => windowMarkup(index + 1, index + 1 === today)).join('')}
            <div class="advent-door" aria-hidden="true">
              <span class="advent-door-leaf"><i class="advent-wreath"></i></span>
              <span class="advent-door-leaf"><i class="advent-wreath"></i></span>
            </div>
          </div>
        </div>
      </div>
      <div class="advent-yard" role="img" aria-label="Lik zamahuje bičem kraj snjegovića koji rješava zadatke na računalu. Drugi lik mete snijeg.">
        <div class="advent-sketch advent-sketch-study">
          <img class="advent-lik advent-lik-whip" src="./advent-lik-bic.webp" alt="" width="384" height="384" decoding="async">
          <img class="advent-snowman" src="./advent-snjegovic.webp" alt="" width="448" height="299" decoding="async">
          <span class="advent-type-spark"></span>
          <span class="advent-whip-trail"></span>
          <span class="advent-startle-snow"></span>
        </div>
        <div class="advent-sketch advent-sketch-sweep">
          <span class="advent-snowbank"></span>
          <img class="advent-lik advent-lik-broom" src="./advent-lik-metla.webp" alt="" width="384" height="384" decoding="async">
          <span class="advent-swept-snow"></span>
        </div>
      </div>
    </div>
  </article>
  <dialog class="advent-task" aria-labelledby="advent-task-title"></dialog>`;
}

function solutionMarkup(steps: string[] | null) {
  return `<details class="advent-help advent-solution"${steps ? '' : ' hidden'}>
        <summary>Rješenje korak po korak</summary>
        <ol class="steps">${(steps ?? []).map(step => `<li>${step}</li>`).join('')}</ol>
      </details>`;
}

function taskMarkup(day: number, problem: AdventTaskView, draft: AdventDraft, solved: boolean) {
  return `<header class="advent-task-header">
      <div>
        <p>${day}. prosinca <span aria-hidden="true">·</span> ${problem.lecture}</p>
        <h2 tabindex="-1" id="advent-task-title">${escape(problem.title)}</h2>
      </div>
      <button type="button" class="advent-close" data-advent-close aria-label="Zatvori zadatak">×</button>
    </header>
    <form class="advent-task-body">
      <p class="prompt">${problem.prompt}</p>
      ${problem.given ? `<div class="given">${problem.given}</div>` : ''}
      <div class="answer-fields">
        ${problem.fields.map((field, index) => renderField(field as Field, index, draft, 'advent', 'problems')).join('')}
      </div>
      <p class="advent-feedback" role="status"${solved ? ' data-correct' : ''}>${solved ? 'Ovaj je prozor riješen.' : ''}</p>
      <div class="advent-task-actions">
        <button type="submit" class="button primary">Provjeri odgovor</button>
        <details class="advent-help">
          <summary>Hint</summary>
          <ul class="steps">${problem.hints.map(hint => `<li>${hint}</li>`).join('')}</ul>
        </details>
      </div>
      ${solutionMarkup(draft.attempted ? draft.steps : null)}
    </form>`;
}

export async function mountAdvent(screen: HTMLElement, store: AdventStore, onStorageError: () => void): Promise<void> {
  const facade = screen.querySelector<HTMLElement>('.advent-facade')!;
  const door = facade.querySelector<HTMLElement>('.advent-door')!;
  const dialog = screen.querySelector<HTMLDialogElement>('.advent-task')!;
  const count = screen.querySelector<HTMLElement>('[data-advent-count]')!;
  const progress = screen.querySelector<HTMLProgressElement>('.advent-progress progress')!;
  let completed = new Set<number>();
  let selected: HTMLElement | undefined;
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  let problem: AdventTaskView;
  let draft: AdventDraft;

  function markSolved(days: Set<number>) {
    completed = days;
    for (const button of facade.querySelectorAll<HTMLElement>('[data-advent-day]')) {
      const day = Number(button.dataset.adventDay);
      button.toggleAttribute('data-solved', completed.has(day));
      button.setAttribute('aria-label', windowLabel(day, button.hasAttribute('aria-current'), completed.has(day)));
    }
    count.textContent = completed.size + ' / ' + adventDays;
    progress.value = completed.size;
  }

  facade.addEventListener('click', event => {
    const windowButton = (event.target as Element).closest<HTMLElement>('[data-advent-day]');
    if (!windowButton || dialog.open) return;
    clearTimeout(openTimer);
    selected?.removeAttribute('data-open');
    selected = windowButton;
    selected.dataset.open = '';
    facade.dataset.doorOpen = '';
    const day = Number(selected.dataset.adventDay);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    door.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' });
    const loading = store.task(day);

    const showTask = async () => {
      if (!facade.isConnected) return;
      try {
        problem = await loading;
      } catch {
        delete facade.dataset.doorOpen;
        selected?.removeAttribute('data-open');
        onStorageError();
        return;
      }
      if (!facade.isConnected || dialog.open) return;
      if (!drafts.has(day)) {
        drafts.set(day, {
          answers: problem.fields.map(field => blankAnswer(field as Field)),
          checkedFields: {},
          attempted: false,
          steps: null
        });
      }
      draft = drafts.get(day)!;
      dialog.innerHTML = taskMarkup(day, problem, draft, completed.has(day));
      dialog.showModal();
      dialog.querySelector('h2')!.focus();
    };

    if (reducedMotion) void showTask();
    else openTimer = setTimeout(() => void showTask(), doorOpeningTime);
  });

  dialog.addEventListener('click', event => {
    if ((event.target as Element).closest('[data-advent-close]')) dialog.close();
  });

  dialog.addEventListener('close', () => {
    delete facade.dataset.doorOpen;
    selected?.removeAttribute('data-open');
    selected?.focus({ preventScroll: true });
  });

  dialog.addEventListener('input', ({ target }) => {
    const control = target as HTMLInputElement;
    if (!control.matches('[data-index]')) return;
    readAnswer(control, dialog, draft);
    dialog.querySelectorAll(`[data-index="${control.dataset.index}"]`).forEach(input => input.removeAttribute('aria-invalid'));
    const feedback = dialog.querySelector<HTMLElement>('.advent-feedback')!;
    feedback.textContent = '';
    delete feedback.dataset.correct;
  });

  dialog.addEventListener('submit', async event => {
    event.preventDefault();
    const feedback = dialog.querySelector<HTMLElement>('.advent-feedback')!;
    if (fieldsStatus(problem.fields as Field[], draft) !== 'complete') {
      feedback.textContent = 'Popuni sva polja za odgovor.';
      return;
    }
    const submit = dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    submit.disabled = true;
    const outcome = await store.check(Number(selected!.dataset.adventDay), draft.answers, draft.checkedFields);
    submit.disabled = false;
    if (outcome.status === 'incomplete') {
      feedback.textContent = 'Popuni sva polja za odgovor.';
      return;
    }

    const { marks, correct } = outcome;
    draft.attempted = true;
    draft.steps = outcome.steps;
    const solution = dialog.querySelector<HTMLDetailsElement>('.advent-solution')!;
    solution.outerHTML = solutionMarkup(outcome.steps);
    dialog.querySelectorAll<HTMLElement>('[data-index]').forEach(control => {
      if (marks[Number(control.dataset.index)] === 1) control.removeAttribute('aria-invalid');
      else control.setAttribute('aria-invalid', 'true');
    });
    feedback.toggleAttribute('data-correct', correct);
    feedback.textContent = correct ? 'Točno! Prozor je riješen.' : 'Provjeri označene dijelove ili otvori Hint.';
    if (!correct) return;
    const day = Number(selected!.dataset.adventDay);
    markSolved(new Set([...completed, day]));
  });

  try {
    markSolved(await store.solvedDays());
  } catch {
    onStorageError();
  }
}
