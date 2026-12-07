/** Result views: session summary with answer review, and statistics. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { TARGET_SECONDS, number } from '@nasp/study-core/v21/problems.mjs';
import { exams, sourceFor } from '@nasp/study-core/v21/practice.mjs';
import { resultTotals } from '@nasp/study-core/v21/results.mjs';
import { proofWeights } from '@nasp/study-core/v21/proofs.mjs';
import { mountResultReaction, resultReaction } from '@nasp/study-core/v21/veteran.mjs';
import type { Draft, Field, ResultEntry, SessionKind, SessionResult, Totals } from '@nasp/study-core';
import { kindOf } from '../app/questions.ts';
import { downloadCsv, statisticsCsv } from '../app/statistics-csv.ts';
import { ui } from '@lang/ui.ts';
import { app, deleteResult, isTimed, navigate, openView, save, savedResults, start, touch } from './store.ts';
import {
  Html,
  Metrics,
  SourceLink,
  headingFor,
  lectureTitle,
  modeName,
  nameFor,
  percent,
  resultDuration,
  score,
  sessionStatus,
  time,
  type KindEntry
} from './format.tsx';
import type { ComponentChildren } from 'preact';

const typed = (kind: SessionKind, entries: ResultEntry[]): KindEntry[] =>
  entries.map(item => ({ ...item, kind: kindOf(kind, item) as ResultEntry['kind'] }));

function groupResults(entries: KindEntry[], groupKey: (entry: KindEntry) => string) {
  const groups = new Map<string, KindEntry[]>();
  for (const entry of entries) {
    const key = groupKey(entry);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }
  return [...groups].map(([id, group]) => ({ id, entries: group, total: resultTotals(group) }));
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
  if (field.type === 'number') return String(answer);
  if (field.type === 'multi') return (answer as number[]).map(index => field.options[index]).join(', ') || ui.common.noOption;
  if (field.type === 'single') return field.options[answer as number] ?? ui.common.answerNotSaved;
  return String(answer);
}

export function TheorySolution({
  problem,
  attempt
}: {
  problem: { fields: Field[]; steps: string[]; lecture: string; reference: string };
  attempt?: ResultEntry['attempt'];
}) {
  const field = problem.fields[0] as Extract<Field, { type: 'single' }>;
  const selected = attempt?.skipped ? null : attempt?.answers?.[0];
  return (
    <>
      <ol class="solution-options" type="A">
        {field.options.map((option, index) => {
          const correct = option === field.answer;
          const picked = index === selected;
          return (
            <li key={index} class={correct ? 'solution-correct' : undefined}>
              <div class="solution-option">
                <span>{option}</span>
                {(correct || picked) && (
                  <span class="solution-labels">
                    {correct && <span class="pill good">{ui.review.correctAnswerPill}</span>}
                    {picked && <span class={'pill ' + (correct ? 'picked' : 'neutral')}>{ui.review.yourAnswerPill}</span>}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {attempt && !attempt.skipped && selected == null && <p class="task-reference">{ui.review.earlierChoiceMissing}</p>}
      <h3>{ui.review.whyCorrect}</h3>
      <p class="explanation">{problem.steps[0]}</p>
      <p class="task-reference">
        {problem.lecture + ' · '}
        <SourceLink lecture={problem.lecture}>{problem.reference}</SourceLink>
      </p>
    </>
  );
}

type ProofLike = { lecture: string; reference: string; steps: string[]; mistake?: string | undefined };

export function ProofSource({ problem }: { problem: ProofLike }) {
  return (
    <p class="task-reference">
      {problem.lecture + ' · '}
      <SourceLink lecture={problem.lecture}>{problem.reference}</SourceLink>
    </p>
  );
}

export function ProofSolution({ problem }: { problem: ProofLike }) {
  return (
    <>
      <h3>{ui.proofs.model}</h3>
      <ol class="steps proof-steps">
        {problem.steps.map((step, i) => (
          <Html key={i} tag="li" html={step} />
        ))}
      </ol>
      <p class="proof-check">
        <strong>{ui.proofs.commonMistake}</strong> {problem.mistake}
      </p>
    </>
  );
}

function ReviewProof({ entry, index, resultId }: { entry: KindEntry; index: number; resultId: string }) {
  const { problem, attempt, points, marks } = entry;
  const skipped = attempt.skipped;
  const max = problem.maxPoints;
  const weights = proofWeights(max);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const panel = useRef<HTMLDetailsElement>(null);
  const verdict = skipped
    ? ui.common.skipped + ' · ' + score({ points: 0, max })
    : points === null
      ? ui.proofs.pending + ' · ' + number(max) + ui.common.pointsShort
      : ui.proofs.selfAssessment + ' · ' + score({ points, max });
  const save = async (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const checks = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].map(input => input.checked);
    setSaving(true);
    const saved = await app.store.assessProof(resultId, index, checks);
    setSaving(false);
    setNote(saved ? ui.proofs.saved : ui.proofs.notSaved);
    if (!saved) return;
    touch();
    if (panel.current) panel.current.open = true;
  };
  return (
    <details class="answer-review" data-proof-review={index} ref={panel}>
      <summary>
        <span class="review-question">
          <span class="mode-code">{(attempt.position ?? index) + 1}.*</span> {problem.title}
        </span>
        <span class="pill neutral">{verdict}</span>
      </summary>
      <div class="review-body">
        <Html tag="p" class="prompt" html={problem.prompt} />
        {!skipped && (
          <p class="proof-response">
            <strong>{ui.proofs.yourProof}</strong>
            <br />
            {String(attempt.answers?.[0] ?? '')}
          </p>
        )}
        <ProofSolution problem={problem} />
        {!skipped && (
          <form class="proof-assessment" data-proof-assessment={index} data-result={resultId} onSubmit={save}>
            <fieldset class="choice-field">
              <legend>{ui.proofs.selfAssessmentTitle}</legend>
              <p>{ui.proofs.selfAssessmentHint}</p>
              <div class="choices">
                {(problem.criteria ?? []).map((criterion, i) => (
                  <label class="choice" key={i}>
                    <input type="checkbox" defaultChecked={Boolean(marks?.[i])} />
                    <span>
                      {criterion} <small>{number(weights[i]) + ui.common.pointsShort}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" class="button secondary" disabled={saving}>
              {ui.proofs.saveSelfAssessment}
            </button>
            <p class="task-reference" data-assessment-note role="status">
              {note}
            </p>
          </form>
        )}
        <ProofSource problem={problem} />
      </div>
    </details>
  );
}

function ReviewAnswer({ entry, index, theory }: { entry: KindEntry; index: number; theory: boolean }) {
  const { problem, attempt, points, marks } = entry;
  const max = problem.maxPoints ?? 2;
  const correct = points === max;
  const verdict = attempt.skipped
    ? ui.common.skipped
    : correct
      ? ui.common.correct
      : (points ?? 0) > 0
        ? ui.common.partiallyCorrect
        : ui.common.wrong;
  return (
    <details class="answer-review">
      <summary>
        <span class="review-question">
          <span class="mode-code">{(attempt.position ?? index) + 1}.</span>{' '}
          {theory ? problem.prompt : <Html html={problem.title} />}
        </span>
        <span class={'pill ' + (correct ? 'good' : 'neutral')}>{verdict + ' · ' + score({ points: points ?? 0, max })}</span>
      </summary>
      <div class="review-body">
        {theory ? (
          <TheorySolution problem={problem} attempt={attempt} />
        ) : (
          <>
            <Html tag="p" class="prompt" html={problem.prompt} />
            {problem.given && <Html tag="div" class="given" html={problem.given} />}
            <dl class="review-fields">
              {problem.fields.map((field, i) => (
                <div key={i}>
                  <dt>
                    <Html html={field.label} />
                  </dt>
                  <dd>
                    {ui.common.yourAnswer} <strong>{submittedAnswer(field, attempt.answers?.[i], attempt.skipped)}</strong>
                  </dd>
                  <dd>
                    {ui.common.correctAnswer} <strong>{answerKey(field)}</strong>
                  </dd>
                  {!attempt.skipped && problem.fields.length > 1 && (
                    <dd class="field-mark">
                      {marks?.[i] === 1
                        ? ui.common.correct
                        : Number(marks?.[i]) > 0
                          ? ui.common.partiallyCorrect
                          : ui.common.wrong}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
            <h3>{ui.common.stepByStep}</h3>
            <ol class="steps">
              {problem.steps.map((step, i) => (
                <Html key={i} tag="li" html={step} />
              ))}
            </ol>
            <p class="task-reference">
              {problem.lecture + ' · '}
              <a href={sourceFor(problem.lecture)} target="_blank" rel="noopener">
                {problem.reference}
              </a>
            </p>
          </>
        )}
      </div>
    </details>
  );
}

/** The veteran's reaction is v21 markup with its own animation; it mounts as an island. */
function Reaction({ id, total }: { id: string; total: Totals }) {
  const box = useRef<HTMLDivElement>(null);
  const html = resultReaction(id, total);
  useEffect(() => {
    if (box.current) mountResultReaction(box.current, id);
  }, [id]);
  return <div ref={box} dangerouslySetInnerHTML={{ __html: html }} />;
}

function EmptySummary() {
  return (
    <>
      <header class="intro">
        <p class="eyebrow">{modeName(app.state.kind) + ' · ' + headingFor(app.session!.exam)}</p>
        <h1 tabIndex={-1}>{ui.summary.title}</h1>
      </header>
      <p class="empty-state">{ui.summary.noProcessedItems}</p>
      <div class="summary-actions">
        <button type="button" class="button primary" data-action="catalog" onClick={() => openView('catalog')}>
          {ui.common.chooseNewPractice}
        </button>
        <button type="button" class="button secondary" data-action="stats" onClick={() => openView('stats')}>
          {ui.common.statistics}
        </button>
      </div>
    </>
  );
}

export function CurrentSummary() {
  const result = savedResults().find(item => item.id === app.session!.id);
  return result ? <Summary result={result} /> : <EmptySummary />;
}

export function Summary({ result, historical = false }: { result: SessionResult; historical?: boolean }) {
  const { kind, exam, scope, planned } = result;
  const entries = typed(kind, result.entries);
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
  const scoreKinds = kind === 'final' ? ['problems', 'theory', 'proof'] : ['problems', 'theory'];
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
  return (
    <>
      <header class="intro">
        <p class="eyebrow">{modeName(kind) + ' · ' + headingFor(exam)}</p>
        <h1 tabIndex={-1}>{ui.summary.title}</h1>
        <p>{(mixed ? '' : nameFor(scope) + ' · ') + sessionStatus(result)}</p>
      </header>
      <Metrics
        items={[
          [total.pending ? ui.summary.pointsSoFar : ui.summary.points, score(total)],
          [countLabel, (isTimed(kind) ? total.count - total.skipped : total.count) + '/' + planned],
          [ui.summary.successRate, percent(total)],
          [ui.summary.totalTime, time(resultDuration(result))]
        ]}
      />
      {mixed && entries.length > 0 && (
        <ul class="outcomes">
          {scoreKinds.map(mode => {
            const subtotal = resultTotals(entries.filter(item => item.kind === mode));
            return (
              <li key={mode}>
                {modeName(mode)} <strong>{score(subtotal)}</strong>
                {subtotal.pending ? ' · ' + ui.summary.pendingCount(subtotal.pending) : ''}
              </li>
            );
          })}
        </ul>
      )}
      {total.pending ? <p class="task-reference">{ui.summary.pendingProofPoints(number(total.pendingMax!))}</p> : null}
      {!historical && <Reaction id={result.id} total={total} />}
      {rows.length ? (
        <section class="results">
          <h2>{groupTitle}</h2>
          <ul class="result-list">
            {rows.map(({ id, entries: group, total: groupTotal, priority }) => {
              const { problem, kind: itemKind } = group[0];
              const theory = itemKind === 'theory';
              const { lecture, title } = problem;
              const missed = [
                ...new Set(
                  group
                    .filter(item => item.points !== null && item.points < item.problem.maxPoints)
                    .map(item => item.problem.title)
                )
              ];
              return (
                <li key={id}>
                  <div>
                    <p class="result-name">
                      <span class="mode-code">{lecture}</span>
                      <strong>{theory ? lectureTitle[lecture] : <Html html={title} />}</strong>
                    </p>
                    <p>{(groupTotal.max ? score(groupTotal) + ui.common.pointsShort + ' · ' : '') + time(groupTotal.seconds)}</p>
                    {theory && missed.length > 0 && <p>{ui.summary.toRepeat + ' · ' + missed.join(', ')}</p>}
                  </div>
                  <div class="result-action">
                    <span class={'pill ' + (priority ? 'neutral' : 'good')}>{ui.summary.flags[priority]}</span>
                    {priority > 0 &&
                      (itemKind === 'proof' ? (
                        <button
                          type="button"
                          class="button text-button"
                          data-proof-lecture={lecture}
                          onClick={() => {
                            app.state.proofLecture = lecture;
                            openView('proofs');
                          }}
                        >
                          {ui.summary.proofGuide}
                        </button>
                      ) : (
                        <button
                          type="button"
                          class="button text-button"
                          data-repeat={id}
                          data-exam={lecture <= 'P06' ? 1 : 2}
                          data-kind={itemKind}
                          onClick={() => start(id, itemKind as SessionKind, lecture <= 'P06' ? 1 : 2)}
                        >
                          {theory ? ui.summary.practiceLecture : ui.summary.practiceType}
                        </button>
                      ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p class="empty-state">{ui.summary.noProcessedItems}</p>
      )}
      {entries.length > 0 && (
        <section class="results">
          <h2>{ui.summary.reviewTitle}</h2>
          <div class="answer-reviews">
            {entries.map((entry, index) =>
              entry.kind === 'proof' ? (
                <ReviewProof key={index} entry={entry} index={index} resultId={result.id} />
              ) : (
                <ReviewAnswer key={index} entry={entry} index={index} theory={entry.kind === 'theory'} />
              )
            )}
          </div>
        </section>
      )}
      <div class="summary-actions">
        {!historical && (
          <button type="button" class="button primary" data-action="catalog" onClick={() => openView('catalog')}>
            {ui.common.chooseNewPractice}
          </button>
        )}
        <button
          type="button"
          class={'button ' + (historical ? 'primary' : 'secondary')}
          data-action="stats"
          onClick={() => openView('stats')}
        >
          {historical ? ui.summary.backToStatistics : ui.common.statistics}
        </button>
      </div>
    </>
  );
}

const resultDate = new Intl.DateTimeFormat(ui.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Zagreb' });

function Breakdown({
  title,
  rows,
  label
}: {
  title: string;
  rows: Array<{ id: string; entries: KindEntry[]; total: Totals }>;
  label: (row: { id: string; entries: KindEntry[] }) => ComponentChildren;
}) {
  return (
    <section class="results">
      <h2>{title}</h2>
      <div class="table-scroll" role="region" aria-label={title} tabIndex={0}>
        <table class="data-table stats-table">
          <thead>
            <tr>
              {ui.stats.headers.map(header => (
                <th scope="col" key={header}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id}>
                <th scope="row">{label(row)}</th>
                <td>{row.total.count}</td>
                <td>
                  {score(row.total)}
                  {row.total.pending ? <span class="topic-mode">{ui.summary.pendingCount(row.total.pending)}</span> : null}
                </td>
                <td>{percent(row.total)}</td>
                <td>{time(Math.round(row.total.seconds / row.total.count))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const exportStatistics = () =>
  downloadCsv(
    statisticsCsv(savedResults(), {
      session: kind => ui.modeNames[kind],
      exam: exam => exams[exam as 1 | 2 | 3]?.title ?? '',
      scope: nameFor
    })
  );

function pickStats(field: 'statsExam' | 'statsKind', value: string) {
  app.state[field] = value;
  save();
  navigate();
}

export function Statistics() {
  const { state } = app;
  const all = savedResults();
  const history = all.filter(
    ({ exam, kind }) =>
      (state.statsExam === 'all' || exam === Number(state.statsExam)) && (state.statsKind === 'all' || kind === state.statsKind)
  );
  const intro = (
    <>
      <header class="intro">
        <h1 tabIndex={-1}>{ui.common.statistics}</h1>
        <p>{ui.stats.intro}</p>
      </header>
      <section class="launch retry-card" aria-label={ui.stats.retryLabel}>
        <p>{ui.stats.retryText}</p>
        <button
          class="button secondary"
          type="button"
          data-action="retry"
          onClick={() => {
            if (['1', '2'].includes(state.statsExam)) state.exam = Number(state.statsExam);
            state.kind = 'retry';
            app.session = state.sessions.retry;
            openView('catalog');
          }}
        >
          {ui.modeNames.retry}
        </button>
      </section>
      <div class="study-filters stats-filters" role="group" aria-label={ui.stats.filtersLabel}>
        <label>
          {ui.common.material}
          <select id="stats-exam" value={state.statsExam} onChange={event => pickStats('statsExam', event.currentTarget.value)}>
            <option value="all">{ui.stats.allMaterial}</option>
            {Object.entries(exams).map(([id, exam]) => (
              <option key={id} value={id}>
                {exam.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          {ui.stats.sessionKind}
          <select id="stats-kind" value={state.statsKind} onChange={event => pickStats('statsKind', event.currentTarget.value)}>
            <option value="all">{ui.stats.allSessions}</option>
            {Object.entries(ui.modeNames).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {all.length > 0 && (
        <p class="stats-export">
          <button class="button secondary" type="button" data-action="export-csv" onClick={exportStatistics}>
            {ui.csv.button}
          </button>
        </p>
      )}
    </>
  );
  if (!history.length) {
    return (
      <>
        {intro}
        <p class="empty-state">{all.length ? ui.stats.noMatchingSessions : ui.stats.noSessions}</p>
      </>
    );
  }
  const entries = history.flatMap(({ kind, entries: items }) => typed(kind, items));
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
    <>
      {intro}
      <Metrics
        items={[
          [ui.stats.savedSessions, history.length],
          [ui.stats.processedItems, total.count],
          [total.pending ? ui.stats.gradedPoints : ui.summary.points, score(total)],
          [ui.summary.successRate, percent(total)],
          [ui.summary.totalTime, time(history.reduce((sum, result) => sum + resultDuration(result), 0))],
          [ui.stats.averagePerItem, time(Math.round(total.seconds / total.count))]
        ]}
      />
      <ul class="outcomes">
        <li>
          {ui.common.correct} <strong>{total.correct}</strong>
        </li>
        <li>
          {ui.common.partiallyCorrect} <strong>{total.partial}</strong>
        </li>
        <li>
          {ui.common.wrong} <strong>{total.wrong}</strong>
        </li>
        <li>
          {ui.common.skipped} <strong>{total.skipped}</strong>
        </li>
        {total.pending ? (
          <li>
            {ui.stats.pendingAssessment} <strong>{total.pending}</strong>
          </li>
        ) : null}
      </ul>
      <Breakdown
        title={ui.stats.byLecture}
        rows={byLecture}
        label={({ id }) => (
          <>
            <span class="mode-code">{id}</span> {lectureTitle[id]}
          </>
        )}
      />
      <Breakdown
        title={ui.stats.byTopic}
        rows={byTopic}
        label={({ entries: group }) => (
          <>
            <span class="mode-code">{group[0].problem.lecture}</span> <Html html={group[0].problem.title} />
            <span class="topic-mode">{modeName(group[0].kind)}</span>
          </>
        )}
      />
      <section class="results">
        <h2>{ui.stats.history}</h2>
        <ul class="result-list">
          {history.map(result => {
            const totals = resultTotals(result.entries);
            const title =
              modeLabel(result.kind) + (['theory', 'problems'].includes(result.kind) ? ' · ' + nameFor(result.scope) : '');
            return (
              <li key={result.id}>
                <div>
                  <p class="result-name">
                    <strong>{title}</strong>
                  </p>
                  <p>
                    {(result.finishedAt ? resultDate.format(result.finishedAt) : ui.stats.earlierSession) +
                      ' · ' +
                      exams[result.exam as 1 | 2 | 3].title}
                  </p>
                  <p>
                    {score(totals) +
                      ui.common.pointsShort +
                      ' · ' +
                      (isTimed(result.kind)
                        ? ui.stats.withAnswerCount(totals.count - totals.skipped, result.planned)
                        : ui.stats.processedCount(totals.count, result.planned)) +
                      ' · ' +
                      time(resultDuration(result)) +
                      (totals.pending ? ui.stats.selfAssessmentInProgress : '') +
                      (result.timedOut || totals.count < result.planned ? ' · ' + sessionStatus(result) : '')}
                  </p>
                </div>
                <div class="result-action">
                  <button
                    type="button"
                    class="button secondary"
                    data-review={result.id}
                    onClick={() => {
                      state.reviewId = result.id;
                      openView('history-detail');
                    }}
                  >
                    {ui.stats.openSummary}
                  </button>
                  <button
                    type="button"
                    class="button text-button danger-text"
                    data-delete-result={result.id}
                    onClick={() => deleteResult(result.id)}
                  >
                    {ui.common.deleteResult}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
