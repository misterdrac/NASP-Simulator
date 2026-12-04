import { fieldsStatus } from '@nasp/study-core/v21/exam.mjs';
import { questionKind, resolveQuestion } from '@nasp/study-core/v21/practice.mjs';
import type { PlanEntry, SessionKind } from '@nasp/study-core';
import type { ClientSession, ShownQuestion } from './types.ts';

/** Rebuilds the question of a plan entry from its v21 seed. */
export function questionFor(kind: SessionKind, item: PlanEntry): ShownQuestion {
  return resolveQuestion(kind, item);
}

/** v21 `questionKind`: an item's own kind (mixed sessions and result entries), else the session kind. */
export function kindOf(kind: SessionKind, item: { kind?: string | undefined }) {
  return questionKind(kind, item as { kind?: 'problems' | 'theory' | 'proof' });
}

export function completedCount(round: ClientSession, kind: SessionKind): number {
  return round.plan.filter((item, index) => fieldsStatus(questionFor(kind, item).fields, round.drafts[index]) === 'complete')
    .length;
}
