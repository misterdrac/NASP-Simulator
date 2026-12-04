import { parseNumber } from './problems.mjs';
import { resolveQuestion } from './practice.mjs';

export const minExamMinutes = 90;
export const maxExamMinutes = 150;

export function isExamDuration(minutes) {
  return Number.isInteger(minutes) && minutes >= minExamMinutes && minutes <= maxExamMinutes;
}

export function remainingExamSeconds(deadline, now = Date.now()) {
  const difference = deadline - now;
  return difference < 0 ? Math.floor(difference / 1000) : Math.ceil(difference / 1000);
}

export function formatExamTime(seconds) {
  const total = Math.abs(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const parts = hours ? [hours, minutes, total % 60] : [minutes, total % 60];
  return (seconds < 0 ? '−' : '') + parts.map(part => String(part).padStart(2, '0')).join(':');
}

export function elapsedMilliseconds(draft, now = Date.now()) {
  if (!draft) return 0;
  return draft.elapsedMs + (draft.startedAt === null ? 0 : Math.max(0, now - draft.startedAt));
}

export function pauseDraft(draft) {
  draft.elapsedMs = elapsedMilliseconds(draft);
  draft.startedAt = null;
}

export const blankAnswer = field => field.type === 'multi' ? [] : field.type === 'single' ? null : '';

export function restoreDrafts(kind, round, active, now = Date.now()) {
  const previous = round.drafts;
  return round.plan.map((item, index) => {
    const { fields } = resolveQuestion(kind, item);
    const legacy = previous ? null : round.attempts[index];
    const saved = previous?.[index] ?? (!previous && index === round.index ? round.current : null);
    const answers = legacy?.answers ?? saved?.answers;
    const draft = {
      answers: fields.map((field, i) => answers?.[i] ?? blankAnswer(field)),
      elapsedMs: legacy ? legacy.seconds * 1000 : (saved?.elapsedMs ?? 0),
      startedAt: legacy ? null : (saved?.startedAt ?? null),
      flagged: Boolean(saved?.flagged),
      skipped: Boolean(legacy?.skipped ?? saved?.skipped),
      checkedFields: { ...saved?.checkedFields },
      legacyGrade: legacy?.marks && !answers ? { marks: legacy.marks, points: legacy.points } : saved?.legacyGrade
    };
    if (saved?.confirmed || (legacy && answers && !legacy.skipped)) {
      fields.forEach((field, i) => { if (field.type === 'multi') draft.checkedFields[i] = true; });
    }
    if (draft.startedAt !== null && (!active || index !== round.index)) {
      draft.elapsedMs = elapsedMilliseconds(draft, now);
      draft.startedAt = null;
    }
    return draft;
  });
}

function isFilled(field, draft, index) {
  const answer = draft.answers[index];
  if (field.type === 'number') return Number.isFinite(parseNumber(answer));
  if (field.type === 'single') return Number.isInteger(answer);
  if (field.type === 'text') return Boolean(answer?.trim());
  return Boolean(answer?.length || draft.checkedFields?.[index] || draft.confirmed);
}

export function fieldsStatus(fields, draft) {
  if (!draft) return 'empty';
  if (draft.skipped) return 'skipped';
  if (draft.legacyGrade) return 'complete';
  if (fields.every((field, index) => isFilled(field, draft, index))) return 'complete';
  return fields.some((field, index) => isFilled(field, draft, index)) ? 'partial' : 'empty';
}

export function draftStatus(item, draft, kind = 'mock') {
  return fieldsStatus(resolveQuestion(kind, item).fields, draft);
}

export function collectAttempts(kind, session, finishedAt, includeEmpty) {
  return session.plan.flatMap((item, index) => {
    const draft = session.drafts[index];
    const problem = resolveQuestion(kind, item);
    const status = fieldsStatus(problem.fields, draft);
    if (!includeEmpty && status === 'empty') return [];
    const skipped = status === 'empty' || status === 'skipped';
    return [{
      id: item.id,
      position: index,
      ...(skipped ? {} : draft?.legacyGrade),
      answers: draft?.legacyGrade ? undefined : problem.fields.map((field, fieldIndex) => (draft && isFilled(field, draft, fieldIndex)) || field.type === 'number'
        ? draft?.answers[fieldIndex] : null),
      seconds: Math.floor(elapsedMilliseconds(draft, finishedAt) / 1000),
      skipped
    }];
  });
}

export const mockAttempts = (session, finishedAt) => collectAttempts('mock', session, finishedAt, true);
