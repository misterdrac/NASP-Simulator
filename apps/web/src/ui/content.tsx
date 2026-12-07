/** Content pages: welcome, question bank, proofs, lecture guide, Advent house. */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

/** Loads a module the first time its page opens, so the first screen stays small. */
function useModule<T>(load: () => Promise<T>): T | undefined {
  const [module, setModule] = useState<T>();
  useEffect(() => {
    let live = true;
    void load().then(loaded => live && setModule(loaded));
    return () => void (live = false);
  }, []);
  return module;
}
import { lectures } from '@nasp/study-core/v21/problems.mjs';
import { theoryCards } from '@nasp/study-core/v21/theory.mjs';
import { exams, resolveQuestion } from '@nasp/study-core/v21/practice.mjs';
import { proofs } from '@nasp/study-core/v21/proofs.mjs';
import { welcomeSlides } from '../views/welcome-slides.ts';
import { lectureAt } from './route.ts';
import { ui } from '@lang/ui.ts';
import { app, leaveWelcome, navigate, save, storageError, touch } from './store.ts';
import { StudyFilters } from './ready.tsx';
import { Html } from './format.tsx';
import { ProofSolution, ProofSource, TheorySolution } from './results.tsx';

/** The navbar entries offered as tiles on the welcome page: lectures, problems, theory, proofs. */
const WELCOME_TABS = '#lectures-tab, [data-kind="problems"], [data-kind="theory"], #proofs-tab';

export function Welcome() {
  const tabs = [...document.querySelectorAll<HTMLElement>('.tabs > *')];
  return (
    <div class="welcome">
      <div class="welcome-slides" aria-hidden="true">
        {welcomeSlides.map((svg, i) => (
          <div key={i} style={{ '--i': i }} dangerouslySetInnerHTML={{ __html: svg }} />
        ))}
      </div>
      <h1>{ui.welcome.title}</h1>
      <p>{ui.welcome.text}</p>
      <button
        type="button"
        class="button primary welcome-start"
        onClick={() => {
          leaveWelcome();
          navigate(true);
        }}
      >
        {ui.welcome.start}
      </button>
      <div class="welcome-tiles">
        {tabs.map((tab, i) =>
          tab.matches(WELCOME_TABS) ? (
            <button
              type="button"
              class="welcome-tile"
              data-tab={i}
              key={i}
              onClick={() => {
                leaveWelcome();
                tab.click();
              }}
            >
              {tab.textContent}
            </button>
          ) : null
        )}
      </div>
    </div>
  );
}

/** Trusted v21 markup that brings its own behaviour: rendered once per change, then mounted. */
function Island({ html, mount }: { html: string; mount: (box: HTMLElement) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (box.current) mount(box.current);
  }, [html]);
  return <div ref={box} style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Lectures() {
  const guide = useModule(() => import('@nasp/study-core/v21/lecture-guide.mjs'));
  if (!guide) return null;
  return (
    <Island
      html={guide.lectureGuide(lectureAt(location.hash))}
      mount={box => {
        guide.mountLectureGuide(box);
        // The P01–P06 collection is no longer linked; the guide's source file stays as in v21.
        for (const link of box.querySelectorAll<HTMLElement>(
          '.lecture-article[data-lecture-id] .lecture-heading .lecture-actions a'
        ))
          if ((link.closest('[data-lecture-id]') as HTMLElement).dataset.lectureId! <= 'P06') link.remove();
        if (lectureAt(location.hash)) box.querySelector(location.hash)?.scrollIntoView();
        if (app.focus) box.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
      }}
    />
  );
}

export function Advent() {
  const house = useModule(() => import('../views/advent-view.ts'));
  if (!house) return null;
  return <Island html={house.adventHouseMarkup()} mount={box => void house.mountAdvent(box, app.store.advent, storageError)} />;
}

const searchText = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(ui.locale).replaceAll('đ', 'd');

export function Bank() {
  const { state } = app;
  const selected = state.selections[state.exam];
  const included = exams[state.exam as 1 | 2].lectures.filter(([id]) => selected === 'mixed' || selected === id);
  const words = searchText(app.bankQuery.trim()).split(/\s+/).filter(Boolean);
  let total = 0;
  let found = 0;
  const groups = included.map(([id, title]) => {
    const cards = theoryCards.filter(card => card.lecture === id);
    total += cards.length;
    const matches = cards.filter(card => {
      const indexed = searchText(card.title + ' ' + card.prompt);
      return words.every(word => indexed.includes(word));
    });
    found += matches.length;
    return { id, title, matches };
  });
  const list = useRef<HTMLDivElement>(null);
  const [allOpen, setAllOpen] = useState(false);
  const sync = () => setAllOpen(!list.current?.querySelector('.bank-question:not([open])'));
  useEffect(sync);
  useEffect(() => {
    const box = list.current!;
    box.addEventListener('toggle', sync, true);
    return () => box.removeEventListener('toggle', sync, true);
  }, []);
  return (
    <>
      <header class="intro">
        <h1 tabIndex={-1}>{ui.bank.title}</h1>
      </header>
      <StudyFilters />
      <div class="bank-tools">
        <label for="bank-search">{ui.bank.search}</label>
        <input
          id="bank-search"
          type="search"
          autocomplete="off"
          placeholder={ui.bank.placeholder}
          value={app.bankQuery}
          onInput={event => {
            app.bankQuery = event.currentTarget.value;
            touch();
          }}
        />
        <div class="bank-controls">
          <p id="bank-count" aria-live="polite">
            {ui.bank.shown(found, total)}
          </p>
          <button
            type="button"
            class="button text-button"
            data-action="toggle-bank-items"
            hidden={!found}
            onClick={() => {
              const open = !allOpen;
              for (const details of list.current!.querySelectorAll<HTMLDetailsElement>('.bank-question')) details.open = open;
            }}
          >
            {allOpen ? ui.bank.closeAll : ui.bank.openAll}
          </button>
        </div>
      </div>
      <div id="bank-results" ref={list}>
        {found === 0 && <p class="empty-state">{ui.bank.noResults}</p>}
        {groups.map(({ id, title, matches }) =>
          matches.length ? (
            <section class="results bank-group" aria-labelledby={'bank-' + id} key={id}>
              <h2 id={'bank-' + id}>
                <span class="mode-code">{id}</span> {title}
              </h2>
              <div class="answer-reviews">
                {matches.map(card => {
                  const position = Number(card.id.split('-')[1]);
                  const seed = (Number(id.slice(1)) * 100 + position) * 2654435761;
                  const problem = resolveQuestion('theory', { id: card.id, seed });
                  return (
                    <details class="answer-review bank-question" data-question-id={card.id} key={card.id}>
                      <summary>
                        <span class="review-question">
                          <span class="mode-code">{position}.</span> {problem.prompt}
                        </span>
                      </summary>
                      <div class="review-body">
                        <TheorySolution problem={problem} />
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>
          ) : null
        )}
      </div>
    </>
  );
}

export function Proofs() {
  const chosen = app.state.proofLecture;
  const filtered = proofs.filter(item => chosen === 'all' || item.lecture === chosen);
  const options: Array<[string, string]> = [['all', ui.common.allLectures], ...lectures];
  return (
    <>
      <header class="intro">
        <h1 tabIndex={-1}>{ui.proofs.title}</h1>
        <p>{ui.proofs.intro}</p>
      </header>
      <div class="study-filters">
        <label>
          {ui.proofs.lecture}
          <select
            id="proof-lecture"
            value={chosen}
            onChange={event => {
              app.state.proofLecture = event.currentTarget.value;
              save();
              navigate();
            }}
          >
            {options.map(([id, title]) => (
              <option key={id} value={id}>
                {(id === 'all' ? '' : id + ' · ') + title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p class="task-reference">{ui.proofs.count(filtered.length)}</p>
      {lectures
        .filter(([lecture]) => chosen === 'all' || chosen === lecture)
        .map(([lecture, title]) => (
          <section class="results bank-group" key={lecture}>
            <h2>
              <span class="mode-code">{lecture}</span> {title}
            </h2>
            <div class="answer-reviews">
              {filtered
                .filter(item => item.lecture === lecture)
                .map(problem => (
                  <details class="answer-review" key={problem.title}>
                    <summary>
                      <span class="review-question">{problem.title}</span>
                    </summary>
                    <div class="review-body">
                      <p class="task-reference">{problem.method + (problem.supplement ? ui.proofs.supplementary : '')}</p>
                      <Html tag="p" class="prompt proof-prompt" html={problem.prompt} />
                      <ProofSolution problem={problem} />
                      <h3>{ui.proofs.whatToShow}</h3>
                      <ul class="steps">
                        {problem.criteria.map(item => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <ProofSource problem={problem} />
                    </div>
                  </details>
                ))}
            </div>
          </section>
        ))}
    </>
  );
}
