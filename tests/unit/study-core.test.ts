import { describe, expect, it } from 'vitest';
import type { AnswerValue, Draft, Field, PlanEntry, SessionKind } from '@nasp/study-core';
import { seeded } from '@nasp/study-core/v21/problem-format.mjs';
import {
  createFinalPlan,
  createMockPlan,
  createPlan,
  finalLengths,
  mockLengths,
  questionKind,
  resolveQuestion,
  theoryLengths
} from '@nasp/study-core/v21/practice.mjs';
import { adventPlan } from '@nasp/study-core/v21/advent.mjs';
import { grade, makeProblem, parseNumber } from '@nasp/study-core/v21/problems.mjs';
import { collectAttempts } from '@nasp/study-core/v21/exam.mjs';
import { assessProof, resultTotals, sessionResult } from '@nasp/study-core/v21/results.mjs';

const cents = (points: number) => Math.round(points * 100);

function emptyDraft(fields: Field[]): Draft {
  return {
    answers: fields.map(field => (field.type === 'multi' ? [] : field.type === 'single' ? null : '')),
    elapsedMs: 0,
    startedAt: null,
    flagged: false,
    skipped: false,
    checkedFields: {}
  };
}

/** The correct answer for every field, read from the v21 answer key (test-only). */
function correctAnswers(fields: Field[]): AnswerValue[] {
  return fields.map(field => {
    if (field.type === 'number') return String(field.answer).replace('.', ',');
    if (field.type === 'single') return field.options.indexOf(field.answer);
    if (field.type === 'multi') return field.answer.map(answer => field.options.indexOf(answer));
    return 'Dokaz';
  });
}

/** Scores a round exactly like the browser does on submit (v21 collectAttempts → sessionResult). */
function score(kind: SessionKind, plan: PlanEntry[], fill: (fields: Field[], index: number) => Partial<Draft>) {
  const drafts = plan.map((entry, index) => {
    const fields = resolveQuestion(kind, entry).fields;
    return { ...emptyDraft(fields), ...fill(fields, index) };
  });
  const timed = kind === 'mock' || kind === 'final';
  const attempts = collectAttempts(kind, { plan, drafts }, 60_000, timed);
  return sessionResult(kind, { plan, drafts, attempts, exam: 1, scope: 'mixed', startedAt: 0, elapsedSeconds: 60 }, 60_000);
}

describe('exam composition (v21)', () => {
  it.each(mockLengths)('mock exam with %i items totals 35 points', size => {
    for (const exam of [1, 2]) {
      const { plan } = createMockPlan(exam, size, { problems: {}, theory: {} }, seeded(size * exam));
      expect(plan).toHaveLength(size);
      expect(plan.reduce((sum, item) => sum + cents(item.maxPoints!), 0)).toBe(3500);
      if (size === 7) expect(plan.every(item => item.maxPoints === 5)).toBe(true);
    }
  });

  it.each(finalLengths)('final with %i items totals 30 points with the v21 proof count', size => {
    const build = () => createFinalPlan(size, {}, seeded(42)).plan;
    const plan = build();
    expect(plan).toEqual(build());
    expect(plan.reduce((sum, item) => sum + cents(item.maxPoints!), 0)).toBe(3000);
    expect(plan.filter(item => questionKind('final', item) === 'proof')).toHaveLength(size === 10 ? 1 : 2);
  });

  it('offers the v21 practice and theory sizes', () => {
    expect(theoryLengths('mixed')).toEqual([6, 12, 18]);
    expect(createPlan({ kind: 'problems', exam: 1, scope: 'mixed', questionCount: undefined }, {}, seeded(1)).plan).toHaveLength(
      7
    );
  });
});

describe('scoring (v21)', () => {
  it('accepts decimal comma, sign and fractions', () => {
    expect(parseNumber('0,75')).toBe(0.75);
    expect(parseNumber('−3/4')).toBe(-0.75);
    expect(parseNumber('3/0')).toBeNaN();
  });

  it('counts empty mock items as zero inside the 35-point maximum', () => {
    const { plan } = createMockPlan(1, 7, { problems: {}, theory: {} }, seeded(11));
    const result = score('mock', plan, (fields, index) => (index === 0 ? { answers: correctAnswers(fields) } : {}));
    const totals = resultTotals(result.entries);
    expect(result.entries).toHaveLength(7);
    expect(cents(totals.max)).toBe(3500);
    expect(cents(totals.points)).toBe(500);
  });

  it('leaves empty practice items out and counts explicit skips as zero', () => {
    const { plan } = createPlan({ kind: 'problems', exam: 1, scope: 'P05', questionCount: 4 }, {}, seeded(5));
    const result = score('problems', plan, (fields, index) =>
      index === 0 ? { answers: correctAnswers(fields) } : index === 1 ? { skipped: true } : {}
    );
    expect(result.entries.map(entry => entry.points)).toEqual([2, 0]);
  });

  it('gives partial credit for multi-select', () => {
    const entry = adventPlan.find(item => makeProblem(item).fields.some(field => field.type === 'multi'))!;
    const problem = makeProblem(entry);
    const answers = correctAnswers(problem.fields).map((answer, index) =>
      problem.fields[index]!.type === 'multi'
        ? [...(answer as number[]), ...[0, 1, 2, 3].filter(i => !(answer as number[]).includes(i)).slice(0, 1)]
        : answer
    );
    const { points } = grade(problem, answers);
    expect(points).toBeGreaterThan(0);
    expect(points).toBeLessThan(2);
  });

  it('keeps a written proof pending until the rubric is self-assessed', () => {
    const { plan } = createFinalPlan(10, {}, seeded(8));
    const result = score('final', plan, fields => (fields[0]?.type === 'text' ? { answers: ['Indukcijom po n.'] } : {}));
    const proof = result.entries.findIndex(entry => entry.kind === 'proof');
    expect(result.entries[proof]!.points).toBeNull();
    expect(assessProof(result, proof, [true, true])).toBe(false);
    expect(assessProof(result, proof, [true, false, true])).toBe(true);
    expect(result.entries[proof]!.points).toBe(2.25);
  });
});

describe('Advent (v21)', () => {
  it('has 24 windows and every one is solved by its own answer key', () => {
    expect(adventPlan).toHaveLength(24);
    for (const entry of adventPlan) {
      const problem = makeProblem(entry);
      expect(grade(problem, correctAnswers(problem.fields)).marks.every(mark => mark === 1)).toBe(true);
    }
  });
});
