/** The running attempt: question cards, the position map, the clock. */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { TARGET_SECONDS, number } from '@nasp/study-core/v21/problems.mjs';
import { formatExamTime, remainingExamSeconds } from '@nasp/study-core/v21/exam.mjs';
import { readAnswer, renderField } from '@nasp/study-core/v21/answer-fields.mjs';
import type { Field } from '@nasp/study-core';
import { kindOf } from '../app/questions.ts';
import type { ShownQuestion } from '../app/types.ts';
import { ui } from '@lang/ui.ts';
import { app, deleteSession, duration, isTimed, openView, questionCards, questionStatus, save, touch } from './store.ts';
import { Html, SourceLink, headingFor, lectureTitle, modeName, time } from './format.tsx';
import { jumpToItem, setReadingItem, submitSession } from './reading.ts';

const statusLabels = ui.attempt.statusLabels;

function clockDetails() {
  const { state, session } = app;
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

function Timer() {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick(n => n + 1), 250);
    return () => clearInterval(timer);
  }, []);
  const { title, label, display, limit, progress, warning } = clockDetails();
  return (
    <div class={'timer' + (warning ? ' over' : '')} id="timer" data-exam={isTimed(app.state.kind) ? '' : undefined}>
      <div class="timer-caption">
        <span id="timer-title">{title}</span>
        <span id="target-label">{label}</span>
      </div>
      <strong id="time-value">{display}</strong>
      <progress id="time-progress" max={limit} value={progress} aria-labelledby="timer-title" />
    </div>
  );
}

function positionLabel(index: number, status: keyof typeof statusLabels) {
  const { state, session } = app;
  return ui.attempt.positionLabel(
    index + 1,
    statusLabels[status],
    kindOf(state.kind, session!.plan[index]) === 'proof',
    session!.drafts[index].flagged
  );
}

function QuestionCard({ problem, index }: { problem: ShownQuestion; index: number }) {
  const { state, session } = app;
  const round = session!;
  const kind = kindOf(state.kind, round.plan[index]);
  const draft = round.drafts[index];
  const theory = kind === 'theory';
  const category = theory ? ui.attempt.theoryQuestion : kind === 'proof' ? ui.attempt.writtenProof : ui.attempt.problem;
  const status = questionStatus(index);
  // The answer fields keep their own state; they are built once per card so typing never redraws them.
  const fields = useMemo(
    () => problem.fields.map((field, i) => renderField(field as Field, i, draft, index, kind)).join(''),
    [round.id, index]
  );
  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (!target.matches('[data-index]')) return;
    const card = target.closest<HTMLElement>('[data-question]')!;
    draft.skipped = false;
    delete draft.legacyGrade;
    readAnswer(target, card, draft);
    app.invalid = {};
    target.removeAttribute('aria-invalid');
    touch();
    save();
  };
  return (
    <section
      class="task-card"
      id={'stavka-' + (index + 1)}
      data-question={index}
      data-kind={kind}
      aria-labelledby={'question-title-' + index}
      onFocusIn={() => setReadingItem(index)}
    >
      <header class="question-header">
        <div>
          <p class="eyebrow">{ui.attempt.itemOf(theory ? ui.attempt.item : category, index + 1, round.plan.length)}</p>
          <h2 id={'question-title-' + index} tabIndex={-1}>
            {theory ? category : <Html html={problem.title} />}
          </h2>
        </div>
        <span class="question-status" data-status={status}>
          {statusLabels[status]}
        </span>
      </header>
      <p class="task-reference">
        {problem.lecture + ' · ' + lectureTitle[problem.lecture]}
        {!theory && state.kind !== 'final' && (
          <>
            {' · '}
            <SourceLink lecture={problem.lecture}>{problem.reference}</SourceLink>
          </>
        )}
        {isTimed(state.kind) && ' · ' + number(problem.maxPoints ?? 2) + ui.common.pointsShort}
      </p>
      {theory ? <p class="prompt">{problem.prompt}</p> : <Html tag="p" class="prompt" html={problem.prompt} />}
      {problem.given && <Html tag="div" class="given" html={problem.given} />}
      <form class="question-form" novalidate onSubmit={event => event.preventDefault()} onInput={onInput} onChange={onInput}>
        <div class="answer-fields" dangerouslySetInnerHTML={{ __html: fields }} />
        <p class="validation" role="status">
          {app.invalid[index] ?? ''}
        </p>
        <div class="actions">
          <button
            type="button"
            class="button text-button flag-toggle"
            data-action="flag"
            aria-pressed={draft.flagged}
            onClick={() => {
              draft.flagged = !draft.flagged;
              touch();
              save();
            }}
          >
            {ui.attempt.flag}
          </button>
          {!isTimed(state.kind) && (
            <button
              type="button"
              class="button text-button skip-action"
              data-action="skip"
              onClick={() => {
                draft.skipped = !draft.skipped;
                if (draft.skipped) {
                  app.invalid = {};
                  document
                    .querySelectorAll('#stavka-' + (index + 1) + ' [aria-invalid]')
                    .forEach(input => input.removeAttribute('aria-invalid'));
                }
                touch();
                save();
              }}
            >
              {draft.skipped ? ui.attempt.include : ui.attempt.skip}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export function QuestionSheet() {
  const { state, session } = app;
  const round = session!;
  const list = questionCards();
  const answered = round.plan.filter((_, index) => questionStatus(index) === 'complete').length;
  return (
    <>
      <header class="intro attempt-intro">
        <p class="eyebrow">{headingFor(round.exam)}</p>
        <h1 tabIndex={-1}>{modeName(state.kind)}</h1>
        <p>{ui.attempt.intro}</p>
        <div class="session-toolbar">
          <button type="button" class="button text-button return-link" data-action="catalog" onClick={() => openView('catalog')}>
            {ui.attempt.backToChoice}
          </button>
          <button type="button" class="button text-button danger-text" data-action="delete-session" onClick={deleteSession}>
            {ui.common.deleteSession}
          </button>
        </div>
      </header>
      <div class="attempt-toolbar">
        <details class="exam-map">
          <summary>
            {ui.attempt.overview} <span id="attempt-progress">{answered + '/' + round.plan.length}</span>
          </summary>
          <nav class="exam-positions" aria-label={ui.attempt.positionsLabel}>
            {round.plan.map((_, index) => {
              const status = questionStatus(index);
              return (
                <button
                  type="button"
                  key={index}
                  class="exam-position"
                  data-position={index}
                  data-status={status}
                  aria-label={positionLabel(index, status)}
                  aria-current={index === round.index ? 'step' : undefined}
                  onClick={() => jumpToItem(index)}
                >
                  {index + 1}
                  {kindOf(state.kind, round.plan[index]) === 'proof' && <sup aria-hidden="true">*</sup>}
                  <span aria-hidden="true" hidden={!round.drafts[index].flagged}>
                    ⚑
                  </span>
                </button>
              );
            })}
          </nav>
        </details>
        {state.kind !== 'theory' && <Timer />}
        <button type="button" class="button primary" data-action="finish" onClick={submitSession}>
          {ui.submitLabels[state.kind]}
        </button>
      </div>
      <div class="question-stack">
        {list.map((problem, index) => (
          <QuestionCard key={round.id + index} problem={problem} index={index} />
        ))}
      </div>
      <p class="task-reference attempt-note">{ui.attempt.solutionsNote}</p>
    </>
  );
}
