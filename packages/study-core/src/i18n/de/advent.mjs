import { makeProblem, grade } from './problems.mjs';
import { blankAnswer, fieldsStatus } from './exam.mjs';
import { escape, readAnswer, renderField } from './answer-fields.mjs';

export const adventPlan = [
  ['duplicate', 2874115364],
  ['tree', 1692178063],
  ['substitution', 3219054798],
  ['lcs', 407830402],
  ['activities', 1145780937],
  ['stack', 2207164315],
  ['polynomial-bounds', 3412881067],
  ['exact-recurrence', 498614230],
  ['annihilator', 1890217562],
  ['alignment', 2476659869],
  ['huffman', 177345093],
  ['counter-flips', 399218364],
  ['asymptotic', 214032476],
  ['master', 2182047310],
  ['recurrence-sum', 3200974134],
  ['matrix-chain', 264908613],
  ['fractional-knapsack', 1283694001],
  ['dynamic-table', 847644762],
  ['duplicate', 706821346],
  ['tree', 3297826016],
  ['annihilator', 3917583020],
  ['lcs', 1890436372],
  ['huffman', 2849716305],
  ['counter-flips', 1997893618]
].map(([id, seed]) => ({ id, seed }));

const storagePrefix = 'nasp-vjezba-advent-v1:';
const completed = new Set();
const drafts = new Map();
const doorOpeningTime = 500;
const dateInZagreb = new Intl.DateTimeFormat('hr-HR', { timeZone: 'Europe/Zagreb', month: 'numeric', day: 'numeric' });
const snowflakes = Array.from({ length: 32 }, (_, index) => {
  const duration = 8 + (index * 7) % 12;
  const offset = (index * 1.7 % duration).toFixed(2);
  const position = (index * 43 + 3) % 100;
  const size = 2 + index % 4;
  const drift = (index * 17) % 81 - 40;
  return `<span class="advent-flake" style="--flake-x:${position}%;--flake-size:${size}px;--flake-drift:${drift}px;--flake-time:${duration}s;--flake-delay:-${offset}s"></span>`;
}).join('');

function decemberDay() {
  const date = dateInZagreb.formatToParts();
  const month = Number(date.find(part => part.type === 'month').value);
  const day = Number(date.find(part => part.type === 'day').value);
  return month === 12 && day <= adventPlan.length ? day : 0;
}

function readProgress() {
  try {
    adventPlan.forEach((_, index) => {
      const day = index + 1;
      if (localStorage.getItem(storagePrefix + day) === '1') completed.add(day);
    });
  } catch {}
}

function windowLabel(day, today, solved) {
  return day + '. Dezember' + (today ? ', heute' : '') + (solved ? ', gelöst' : '');
}

function windowMarkup(day, today) {
  const solved = completed.has(day);
  return `<button type="button" class="advent-window" data-advent-day="${day}"${solved ? ' data-solved' : ''}${today ? ' aria-current="date"' : ''}
      aria-label="${windowLabel(day, today, solved)}" aria-haspopup="dialog">
      <span class="advent-window-number" aria-hidden="true">${day}</span>
      <span class="advent-window-tick" aria-hidden="true">✓</span>
    </button>`;
}

export function adventHouse() {
  readProgress();
  const today = decemberDay();
  return `<article class="advent-landscape">
    <div class="advent-snowfall" aria-hidden="true">${snowflakes}</div>
    <header class="advent-header">
      <div>
        <h1 tabindex="-1">NASP-Adventshaus</h1>
        <p>Öffne ein Fenster und löse die Aufgabe hinter der Tür.</p>
      </div>
      <div class="advent-progress">
        <p><strong data-advent-count>${completed.size} / ${adventPlan.length}</strong> gelöst</p>
        <progress value="${completed.size}" max="${adventPlan.length}" aria-label="Gelöste Adventsaufgaben"></progress>
        ${today ? `<span class="advent-today">Heute ist der ${today}. Dezember</span>` : ''}
      </div>
    </header>
    <div class="advent-stage">
      <div class="advent-house">
        <div class="advent-roof" aria-hidden="true"></div>
        <div class="advent-wall">
          <div class="advent-facade" role="group" aria-label="Adventskalender">
            ${adventPlan.map((_, index) => windowMarkup(index + 1, index + 1 === today)).join('')}
            <div class="advent-door" aria-hidden="true">
              <span class="advent-door-leaf"><i class="advent-wreath"></i></span>
              <span class="advent-door-leaf"><i class="advent-wreath"></i></span>
            </div>
          </div>
        </div>
      </div>
      <div class="advent-yard" role="img" aria-label="Eine Figur schwingt eine Peitsche neben einem Schneemann, der am Computer Aufgaben löst. Eine weitere Figur fegt Schnee.">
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

function taskMarkup(day, problem, draft) {
  const solved = completed.has(day);
  return `<header class="advent-task-header">
      <div>
        <p>${day}. Dezember <span aria-hidden="true">·</span> ${problem.lecture}</p>
        <h2 tabindex="-1" id="advent-task-title">${escape(problem.title)}</h2>
      </div>
      <button type="button" class="advent-close" data-advent-close aria-label="Aufgabe schließen">×</button>
    </header>
    <form class="advent-task-body">
      <p class="prompt">${problem.prompt}</p>
      ${problem.given ? `<div class="given">${problem.given}</div>` : ''}
      <div class="answer-fields">
        ${problem.fields.map((field, index) => renderField(field, index, draft, 'advent', 'problems')).join('')}
      </div>
      <p class="advent-feedback" role="status"${solved ? ' data-correct' : ''}>${solved ? 'Dieses Fenster ist gelöst.' : ''}</p>
      <div class="advent-task-actions">
        <button type="submit" class="button primary">Antwort prüfen</button>
        <details class="advent-help">
          <summary>Tipp</summary>
          <ul class="steps">${problem.hints.map(hint => `<li>${hint}</li>`).join('')}</ul>
        </details>
      </div>
      <details class="advent-help advent-solution"${draft.attempted || solved ? '' : ' hidden'}>
        <summary>Lösung Schritt für Schritt</summary>
        <ol class="steps">${problem.steps.map(step => `<li>${step}</li>`).join('')}</ol>
      </details>
    </form>`;
}

export function mountAdventHouse(screen, onStorageError) {
  const facade = screen.querySelector('.advent-facade');
  const door = facade.querySelector('.advent-door');
  const dialog = screen.querySelector('.advent-task');
  const count = screen.querySelector('[data-advent-count]');
  const progress = screen.querySelector('.advent-progress progress');
  let selected;
  let openTimer;
  let problem;
  let draft;

  facade.addEventListener('click', event => {
    const windowButton = event.target.closest('[data-advent-day]');
    if (!windowButton || dialog.open) return;
    clearTimeout(openTimer);
    selected?.removeAttribute('data-open');
    selected = windowButton;
    selected.dataset.open = '';
    facade.dataset.doorOpen = '';
    const day = Number(selected.dataset.adventDay);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    door.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' });

    const showTask = () => {
      if (!facade.isConnected) return;
      problem = makeProblem(adventPlan[day - 1]);
      if (!drafts.has(day)) {
        drafts.set(day, { answers: problem.fields.map(blankAnswer), checkedFields: {}, attempted: false });
      }
      draft = drafts.get(day);
      dialog.innerHTML = taskMarkup(day, problem, draft);
      dialog.showModal();
      dialog.querySelector('h2').focus();
    };

    if (reducedMotion) showTask();
    else openTimer = setTimeout(showTask, doorOpeningTime);
  });

  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-advent-close]')) dialog.close();
  });

  dialog.addEventListener('close', () => {
    delete facade.dataset.doorOpen;
    selected.removeAttribute('data-open');
    selected.focus({ preventScroll: true });
  });

  dialog.addEventListener('input', ({ target }) => {
    if (!target.matches('[data-index]')) return;
    readAnswer(target, dialog, draft);
    dialog.querySelectorAll(`[data-index="${target.dataset.index}"]`).forEach(control => control.removeAttribute('aria-invalid'));
    const feedback = dialog.querySelector('.advent-feedback');
    feedback.textContent = '';
    delete feedback.dataset.correct;
  });

  dialog.addEventListener('submit', event => {
    event.preventDefault();
    const feedback = dialog.querySelector('.advent-feedback');
    if (fieldsStatus(problem.fields, draft) !== 'complete') {
      feedback.textContent = 'Fülle alle Antwortfelder aus.';
      return;
    }

    const { marks } = grade(problem, draft.answers);
    const correct = marks.every(mark => mark === 1);
    draft.attempted = true;
    dialog.querySelector('.advent-solution').hidden = false;
    dialog.querySelectorAll('[data-index]').forEach(control => {
      if (marks[Number(control.dataset.index)] === 1) control.removeAttribute('aria-invalid');
      else control.setAttribute('aria-invalid', 'true');
    });
    feedback.toggleAttribute('data-correct', correct);
    feedback.textContent = correct ? 'Richtig! Das Fenster ist gelöst.' : 'Prüfe die markierten Teile oder öffne den Tipp.';
    if (!correct) return;

    const day = Number(selected.dataset.adventDay);
    completed.add(day);
    selected.dataset.solved = '';
    selected.setAttribute('aria-label', windowLabel(day, selected.hasAttribute('aria-current'), true));
    count.textContent = completed.size + ' / ' + adventPlan.length;
    progress.value = completed.size;
    try { localStorage.setItem(storagePrefix + day, '1'); }
    catch { onStorageError(); }
  });
}
