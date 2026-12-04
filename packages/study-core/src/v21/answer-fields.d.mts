import type { Draft, Field, QuestionKind, SessionKind } from './model.d.mts';
export function escape(raw: unknown): string;
export function renderField(
  field: Field,
  index: number,
  draft: Pick<Draft, 'answers' | 'checkedFields'>,
  itemIndex: number | string,
  kind: QuestionKind | SessionKind
): string;
export function readAnswer(
  target: HTMLInputElement | HTMLTextAreaElement,
  card: Element,
  draft: Pick<Draft, 'answers' | 'checkedFields'>
): void;
