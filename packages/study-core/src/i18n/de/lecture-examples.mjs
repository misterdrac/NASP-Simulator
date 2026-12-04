import { escapeHtml, lectureLabs } from './lecture-labs.mjs';
import { mountRedBlackPractice, redBlackPractice } from './red-black-practice.mjs';

export function lectureExamples(treeMode) {
  return `<section class="lesson-examples" aria-label="Interaktive Beispiele" data-lecture-examples>
    <h3>Gelöste Beispiele</h3>
    <div class="lesson-picker">
      <label class="length-control" data-lesson-chooser>Beispiel<select data-lesson-example></select></label>
      <details class="lesson-parameters" data-lesson-parameters hidden>
        <summary>Daten ändern</summary>
        <form data-lesson-form>
          <div class="study-filters lesson-fields" data-lesson-fields></div>
          <button type="submit" class="button secondary">Daten übernehmen</button>
          <p role="alert" class="lesson-error" data-lesson-error hidden></p>
        </form>
      </details>
    </div>
    ${treeMode ? `<div data-lesson-red-black>${redBlackPractice(treeMode)}</div>` : ''}
    <div data-lesson-walkthrough>
      <div class="lesson-task" data-lesson-task></div>
      <div class="lesson-controls">
        <div class="lesson-step-buttons">
          <button type="button" class="button secondary" data-lesson-previous>Vorheriger Schritt</button>
          <button type="button" class="button primary" data-lesson-next>Erster Schritt</button>
          <button type="button" class="button text-button" data-lesson-all>Gesamter Lösungsweg</button>
        </div>
        <p data-lesson-position class="lesson-position" aria-live="polite"></p>
      </div>
      <div class="lesson-step" data-lesson-step></div>
      <details class="lesson-shortcut" data-lesson-shortcut hidden>
        <summary>Schnelleres Verfahren</summary>
        <div data-lesson-tip></div>
      </details>
    </div>
  </section>`;
}

function fromTemplate(template, tip) {
  const { content, dataset } = template;
  return {
    title: content.querySelector('h4').textContent,
    prompt: content.querySelector('[data-example-task]').innerHTML,
    steps: [...content.querySelector('ol').children].map(li => li.innerHTML),
    lab: lectureLabs[dataset.lab],
    tip
  };
}

function fieldMarkup(key, { label, value, options, min, max }) {
  const attrs = `name="${key}"`;
  let control;
  if (options) {
    control = `<select ${attrs}>${options.map(option => `<option${option === value ? ' selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select>`;
  } else if (typeof value === 'number') {
    control = `<input ${attrs} type="number" step="1" min="${min}" max="${max}" value="${value}" required>`;
  } else {
    control = `<input ${attrs} type="text" value="${escapeHtml(value)}" spellcheck="false">`;
  }
  return `<label>${escapeHtml(label)}${control}</label>`;
}

function readFields(form, fields) {
  const values = new FormData(form);
  return Object.fromEntries(Object.entries(fields).map(([name, { value }]) =>
    [name, typeof value === 'number' ? Number(values.get(name)) : values.get(name)]));
}

export function mountLectureExamples(topic, treeMode) {
  const query = selector => topic.querySelector(selector);
  const select = query('[data-lesson-example]');
  const editor = query('[data-lesson-parameters]');
  const form = query('[data-lesson-form]');
  const error = query('[data-lesson-error]');
  const previous = query('[data-lesson-previous]');
  const next = query('[data-lesson-next]');
  const all = query('[data-lesson-all]');
  const step = query('[data-lesson-step]');
  const shortcut = query('[data-lesson-shortcut]');
  const redBlack = query('[data-lesson-red-black]');
  const tip = query('template[data-example-tip]')?.innerHTML.trim();
  const examples = [...topic.querySelectorAll('template[data-example]')].map(template => fromTemplate(template, tip));
  if (redBlack) {
    examples.unshift({ title: 'Rot-Schwarz-Baum-Simulator', redBlack: true });
    mountRedBlackPractice(redBlack.querySelector('[data-rb-practice]'), treeMode);
  }

  query('[data-lesson-chooser]').hidden = examples.length < 2;
  select.replaceChildren(...examples.map(({ title }, index) => new Option(title, index)));
  select.value = '0';
  let active;
  let exercise;
  let shown;
  let showAll;

  function draw() {
    const count = exercise.steps.length;
    previous.disabled = showAll || shown === 0;
    next.disabled = showAll || shown === count;
    next.textContent = shown ? 'Nächster Schritt' : 'Erster Schritt';
    all.textContent = showAll ? 'Lösungsweg ausblenden' : 'Gesamter Lösungsweg';
    query('[data-lesson-position]').textContent = showAll || !shown ? '' : `Schritt ${shown} / ${count}`;
    step.innerHTML = showAll
      ? `<ol>${exercise.steps.map(value => `<li>${value}</li>`).join('')}</ol>`
      : shown ? exercise.steps[shown - 1] : '';
  }

  function start(nextExercise) {
    exercise = nextExercise;
    shown = 0;
    showAll = false;
    query('[data-lesson-task]').innerHTML = exercise.prompt;
    draw();
  }

  function clearError() {
    error.hidden = true;
    error.textContent = '';
  }

  function chooseExample() {
    active = examples[Number(select.value)];
    if (redBlack) redBlack.hidden = !active.redBlack;
    query('[data-lesson-walkthrough]').hidden = Boolean(active.redBlack);
    editor.hidden = !active.lab;
    editor.open = false;
    clearError();
    if (active.redBlack) return;
    shortcut.hidden = !active.tip;
    shortcut.open = false;
    query('[data-lesson-tip]').innerHTML = active.tip ?? '';
    if (active.lab) {
      const { fields, solve } = active.lab;
      query('[data-lesson-fields]').innerHTML = Object.entries(fields).map(([name, field]) => fieldMarkup(name, field)).join('');
      start(solve(readFields(form, fields)));
    } else {
      start(active);
    }
  }

  select.addEventListener('change', chooseExample);
  form.addEventListener('input', clearError);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const { fields, solve } = active.lab;
    try {
      start(solve(readFields(form, fields)));
      editor.open = false;
      next.focus({ preventScroll: true });
    } catch (problem) {
      if (!(problem instanceof RangeError)) throw problem;
      error.hidden = false;
      error.textContent = problem.message;
    }
  });
  previous.addEventListener('click', () => { shown--; draw(); });
  next.addEventListener('click', () => { shown++; draw(); });
  all.addEventListener('click', () => { showAll = !showAll; draw(); });
  chooseExample();
}
