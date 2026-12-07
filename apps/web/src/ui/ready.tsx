/** Start pages: problems and theory, mock midterm, retry, final. */
import { useEffect, useState } from 'preact/hooks';
import { types } from '@nasp/study-core/v21/problems.mjs';
import { theoryCards } from '@nasp/study-core/v21/theory.mjs';
import {
  exams,
  theoryLengths,
  mockComposition,
  mockLengths,
  finalComposition,
  finalLengths,
  examPoints,
  retryTopics,
  practiceHref,
  practiceLengths
} from '@nasp/study-core/v21/practice.mjs';
import {
  formatExamTime,
  isExamDuration,
  maxExamMinutes,
  minExamMinutes,
  remainingExamSeconds
} from '@nasp/study-core/v21/exam.mjs';
import type { SessionKind } from '@nasp/study-core';
import { ui } from '@lang/ui.ts';
import { answeredCount, app, navigate, openView, deleteSession, save, savedResults, start } from './store.ts';
import { headingFor, nameFor } from './format.tsx';
import { submitSession } from './reading.ts';

type Pick = (value: string) => void;

/** A select that saves its choice and redraws the page. */
function Select({
  id,
  value,
  options,
  onPick,
  ...rest
}: {
  id?: string;
  value: string | number;
  options: Array<[string | number, string | number]>;
  onPick: Pick;
  [key: string]: unknown;
}) {
  return (
    <select id={id} value={String(value)} onChange={event => onPick(event.currentTarget.value)} {...rest}>
      {options.map(([id, label]) => (
        <option key={id} value={String(id)}>
          {label}
        </option>
      ))}
    </select>
  );
}

const pickExam: Pick = value => {
  app.state.exam = Number(value);
  save();
  navigate();
};

function ExamSelect() {
  return (
    <label for="exam-select">
      {ui.common.exam}
      <Select
        id="exam-select"
        value={app.state.exam}
        options={([1, 2] as const).map(id => [id, exams[id].title])}
        onPick={pickExam}
      />
    </label>
  );
}

export function StudyFilters() {
  const { state } = app;
  const lessons: Array<[string, string]> = [
    ['mixed', ui.common.allLectures],
    ...exams[state.exam as 1 | 2].lectures.map(([id, title]): [string, string] => [id, id + ' · ' + title])
  ];
  return (
    <div class="study-filters" role="group" aria-label={ui.filters.groupLabel}>
      <ExamSelect />
      <label for="lecture-select">
        {ui.common.material}
        <Select
          id="lecture-select"
          value={state.selections[state.exam]}
          options={lessons}
          onPick={value => {
            state.selections[state.exam] = value;
            save();
            navigate();
          }}
        />
      </label>
    </div>
  );
}

/** Seconds left of a running exam, ticking once a second. */
function ExamRemaining() {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick(n => n + 1), 250);
    return () => clearInterval(timer);
  }, []);
  const seconds = remainingExamSeconds(app.session!.deadline!);
  return (
    <>
      {ui.ready.examTimePrefix}
      <strong id="exam-remaining" class={seconds <= 0 ? 'over' : undefined}>
        {formatExamTime(seconds)}
      </strong>
    </>
  );
}

function DurationSetting() {
  return (
    <label for="exam-minutes">
      {ui.filters.timeLimit}{' '}
      <input
        id="exam-minutes"
        type="number"
        min={minExamMinutes}
        max={maxExamMinutes}
        step="1"
        required
        value={app.state.examMinutes}
        aria-label={ui.filters.timeLimitAria}
        aria-describedby="exam-minutes-range"
        onChange={event => {
          if (!isExamDuration(event.currentTarget.valueAsNumber)) return;
          app.state.examMinutes = event.currentTarget.valueAsNumber;
          save();
        }}
      />
      <small id="exam-minutes-range">{ui.filters.timeLimitRange(minExamMinutes, maxExamMinutes)}</small>
    </label>
  );
}

function ResumeCard({ heading, children }: { heading: string; children: preact.ComponentChildren }) {
  return (
    <div class="resume">
      <p>
        <strong>{heading}</strong>
        <br />
        {children}
      </p>
      <div class="launch-actions">
        <button type="button" class="button secondary" data-action="resume" onClick={() => openView('question')}>
          {ui.common.resumeSession}
        </button>
        <button type="button" class="button text-button" data-action="finish" onClick={submitSession}>
          {ui.submitLabels[app.state.kind]}
        </button>
        <button type="button" class="button text-button danger-text" data-action="delete-session" onClick={deleteSession}>
          {ui.common.deleteSession}
        </button>
      </div>
    </div>
  );
}

const startExam = () => {
  const input = document.querySelector<HTMLInputElement>('#exam-minutes');
  if (input && !input.reportValidity()) return;
  if (input) app.state.examMinutes = input.valueAsNumber;
  if (app.state.kind === 'final') start('mixed', 'final', 3);
  else start();
};

const lengthOptions = (sizes: readonly number[]): Array<[number, number]> => sizes.map(size => [size, size]);

function MixedReady({ kind }: { kind: 'mock' | 'retry' }) {
  const { state, session } = app;
  const mock = kind === 'mock';
  const topics = mock ? [] : retryTopics(savedResults(), state.exam);
  const count = mock ? state.mockLength : Math.min(topics.length, 8);
  const composition = mockComposition(count);
  const active = session && !session.finished;
  const description = mock
    ? ui.ready.mockDescription(composition.problems, composition.theory, examPoints.mock, count === 7)
    : ui.ready.retryDescription(count);
  return (
    <>
      <header class="intro">
        <h1 tabIndex={-1}>{mock ? ui.modeNames.mock : ui.modeNames.retry}</h1>
        <p>{mock ? ui.ready.mockIntro : ui.ready.retryIntro}</p>
      </header>
      <div class={'study-filters' + (mock ? ' mock-filters' : '')} role="group" aria-label={ui.filters.sessionSettings}>
        <ExamSelect />
        {mock && (
          <label>
            {ui.common.itemCount}
            <Select
              id="mock-length"
              value={count}
              options={lengthOptions(mockLengths)}
              onPick={value => {
                state.mockLength = Number(value);
                save();
                navigate();
              }}
            />
          </label>
        )}
        {mock && <DurationSetting />}
      </div>
      {active && (
        <ResumeCard heading={ui.common.sessionInProgress}>
          {headingFor(session.exam)}
          {mock ? <ExamRemaining /> : ' · ' + ui.common.answeredOf(answeredCount(session), session.plan.length)}
        </ResumeCard>
      )}
      {count ? (
        <section class="launch" aria-label={ui.common.startSessionLabel}>
          <div>
            <h2>{headingFor(state.exam)}</h2>
            <p>{description}</p>
          </div>
          <button type="button" class="button primary" data-action="start" onClick={startExam}>
            {mock ? ui.ready.startMock : ui.ready.startRetry}
          </button>
        </section>
      ) : (
        <p class="empty-state">{ui.ready.noRetryMistakes}</p>
      )}
    </>
  );
}

function FinalReady() {
  const { state, session } = app;
  const { problems, theory, proof } = finalComposition(state.finalLength);
  const active = session && !session.finished;
  return (
    <>
      <header class="intro">
        <h1 tabIndex={-1}>{ui.modeNames.final}</h1>
        <p>{ui.ready.finalRange}</p>
      </header>
      {active && (
        <ResumeCard heading={ui.ready.finalInProgress}>
          {ui.common.itemsCount(session.plan.length)}
          <ExamRemaining />
        </ResumeCard>
      )}
      <div class="study-filters">
        <label>
          {ui.common.itemCount}
          <Select
            id="final-length"
            value={state.finalLength}
            options={lengthOptions(finalLengths)}
            onPick={value => {
              state.finalLength = Number(value);
              save();
              navigate();
            }}
          />
        </label>
        <DurationSetting />
      </div>
      <section class="launch" aria-label={ui.ready.startFinalLabel}>
        <div>
          <h2>{ui.ready.examComposition}</h2>
          <p>{ui.ready.finalBreakdown(problems, theory, proof, examPoints.final)}</p>
        </div>
        <button type="button" class="button primary" data-action="start" onClick={startExam}>
          {ui.ready.startFinal}
        </button>
      </section>
      <p class="task-reference">{ui.ready.proofFootnote}</p>
    </>
  );
}

export function Ready() {
  const { state, session } = app;
  if (state.kind === 'final') return <FinalReady />;
  if (state.kind === 'mock' || state.kind === 'retry') return <MixedReady kind={state.kind} />;
  const exam = exams[state.exam as 1 | 2];
  const scope = state.selections[state.exam];
  const mixed = scope === 'mixed';
  const theory = state.kind === 'theory';
  const active = session && !session.finished;
  const included = mixed ? exam.lectures : exam.lectures.filter(([id]) => id === scope);
  const heading = mixed ? (theory ? ui.common.mixedQuiz : ui.common.mixedPractice) : nameFor(scope);
  const theoryOptions = theory ? theoryLengths(scope) : [];
  const count = mixed ? 7 : state.problemCount;
  const activeLabel = active
    ? (session.scope === 'mixed' ? nameFor(session.scope) + ' · ' + exams[session.exam as 1 | 2].title : nameFor(session.scope)) +
      ' · ' +
      ui.common.answeredOf(answeredCount(session), session.plan.length)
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
    <>
      <header class="intro">
        <h1 tabIndex={-1}>{theory ? ui.ready.theoryTitle : ui.ready.problemsTitle}</h1>
      </header>
      <StudyFilters />
      {active && <ResumeCard heading={ui.common.sessionInProgress}>{activeLabel}</ResumeCard>}
      <section class="launch" aria-label={ui.common.startSessionLabel}>
        <div>
          <h2>{heading}</h2>
          <p>{theory ? ui.ready.theoryMeta : ui.ready.problemsMeta(count)}</p>
        </div>
        <div class="launch-actions">
          {theory && (
            <label class="length-control">
              {ui.ready.questionCount}
              <Select
                data-theory-length
                value={theoryOptions[state.theoryLength] ? state.theoryLength : 1}
                options={theoryOptions.map((size, index) => [index, size])}
                onPick={value => {
                  state.theoryLength = Number(value);
                  save();
                  navigate();
                }}
              />
            </label>
          )}
          {!theory && !mixed && (
            <label class="length-control">
              {ui.ready.problemCount}
              <Select
                id="problem-count"
                value={count}
                options={lengthOptions(practiceLengths)}
                onPick={value => {
                  state.problemCount = Number(value);
                  save();
                  navigate();
                }}
              />
            </label>
          )}
          <button type="button" class="button primary" data-action="start" onClick={() => start()}>
            {startLabel}
          </button>
        </div>
      </section>
      <div class="study-crosslink">
        <a href={practiceHref(theory ? 'problems' : 'theory', scope, state.exam)}>
          {theory ? ui.ready.problemsSameMaterial : ui.ready.theorySameMaterial}
        </a>
        {theory && <a href="#banka-pitanja">{ui.ready.openBank}</a>}
      </div>
      {!theory && !mixed ? (
        <section class="results">
          <h2>{ui.ready.practiceByType}</h2>
          <ul class="practice-types">
            {types
              .filter(type => type.lecture === scope)
              .map(type => (
                <li key={type.id}>
                  <button
                    type="button"
                    class="button secondary"
                    data-repeat={type.id}
                    data-exam={state.exam}
                    data-kind="problems"
                    onClick={() => start(type.id, 'problems' as SessionKind, state.exam)}
                  >
                    {type.title}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ) : (
        <details class="topics">
          <summary>{theory ? ui.ready.theoryTopics : ui.ready.problemTypes}</summary>
          <ul>
            {included.map(([id, title]) => {
              const pool: Array<{ lecture: string; title: string }> = theory ? theoryCards : types;
              const content = [...new Set(pool.filter(item => item.lecture === id).map(item => item.title))];
              return (
                <li key={id}>
                  {mixed && (
                    <p class="topic-label">
                      <span class="mode-code">{id}</span>
                      {title}
                    </p>
                  )}
                  <p class="topic-list">{content.join(' · ')}</p>
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </>
  );
}
