import { grade, pointsForMarks } from './problems.mjs';
import { questionKind, resolveQuestion, variantOf } from './practice.mjs';
import { proofWeights } from './proofs.mjs';

export const resultPrefix = 'nasp-vjezba-rezultat:';

export function sessionId(kind, session) {
  return session.id ?? 'ranija-' + kind + '-' + session.plan.map(({ id, seed }) => id + '_' + seed).join('_');
}

export function sessionResult(kind, session, finishedAt = null) {
  const entries = session.attempts.map(({ answers, seconds, skipped, position = undefined, ...savedGrade }, index) => {
    const item = session.plan[position ?? index];
    const mode = questionKind(kind, item);
    const source = resolveQuestion(kind, item);
    const { id, lecture, title, reference, prompt, given, fields, steps, criteria, mistake, maxPoints = 2 } = source;
    const assessment = mode === 'proof' ? { points: skipped ? 0 : null, marks: null }
      : savedGrade.marks ? { ...savedGrade, points: item.maxPoints === undefined ? savedGrade.points : pointsForMarks(savedGrade.marks, maxPoints) }
      : grade({ fields, maxPoints }, answers ?? [], skipped);
    return {
      kind: mode,
      variant: mode === 'problems' ? variantOf(source) : undefined,
      problem: { id, lecture, title, reference, prompt, given, fields, steps, criteria, mistake, maxPoints },
      attempt: { id, answers, seconds, skipped, position },
      marks: assessment.marks,
      points: assessment.points
    };
  });
  return {
    id: sessionId(kind, session),
    kind,
    exam: session.exam,
    scope: session.scope,
    finishedAt,
    planned: session.plan.length,
    elapsedSeconds: session.elapsedSeconds,
    timedOut: session.timedOut,
    entries
  };
}

export function assessProof(result, index, checks) {
  const item = result.entries[index];
  if (item?.kind !== 'proof' || item.attempt.skipped || checks.length !== item.problem.criteria.length
    || checks.some(check => typeof check !== 'boolean')) return false;
  item.marks = checks;
  item.points = Math.round(100 * proofWeights(item.problem.maxPoints).reduce((sum, weight, i) => sum + (checks[i] ? weight : 0), 0)) / 100;
  return true;
}

export function readResults(storage) {
  const list = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(resultPrefix)) continue;
    try {
      const item = JSON.parse(storage.getItem(key));
      if (item?.id === key.slice(resultPrefix.length) && item.entries?.length) list.push(item);
    } catch {}
  }
  return list;
}

export function resultTotals(entries) {
  const total = { count: entries.length, points: 0, max: 0, correct: 0, partial: 0, wrong: 0, skipped: 0, seconds: 0 };
  for (const { problem, attempt, points } of entries) {
    total.seconds += attempt.seconds;
    total.max += problem.maxPoints;
    if (points === null) {
      total.pending = (total.pending ?? 0) + 1;
      total.pendingMax = (total.pendingMax ?? 0) + problem.maxPoints;
      continue;
    }
    total.points += points;
    if (attempt.skipped) total.skipped++;
    else if (points === problem.maxPoints) total.correct++;
    else if (points > 0) total.partial++;
    else total.wrong++;
  }
  total.points = Math.round(total.points * 100) / 100;
  total.max = Math.round(total.max * 100) / 100;
  return total;
}
