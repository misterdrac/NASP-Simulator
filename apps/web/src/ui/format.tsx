/** Shared text helpers and small components for the Preact views. */
import type { ComponentChildren } from 'preact';
import { lectures, types, number } from '@nasp/study-core/v21/problems.mjs';
import { exams, sourceFor } from '@nasp/study-core/v21/practice.mjs';
import { resultTotals } from '@nasp/study-core/v21/results.mjs';
import type { ResultEntry, SessionKind, SessionResult } from '@nasp/study-core';
import { ui } from '@lang/ui.ts';

/** Trusted course content (prompts, steps, labels) that carries its own markup. User text never goes through here. */
export function Html({
  html,
  tag: Tag = 'span',
  ...rest
}: {
  html: string;
  tag?: 'span' | 'div' | 'p' | 'strong' | 'li';
  class?: string;
}) {
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

export const lectureTitle = Object.fromEntries(lectures) as Record<string, string>;
const typeById = Object.fromEntries(types.map(type => [type.id, type]));
export const nameFor = (scope: string) => lectureTitle[scope] ?? typeById[scope]?.title ?? ui.common.mixedPractice;
export const headingFor = (exam: number) => exams[exam as 1 | 2 | 3].title + ' · ' + exams[exam as 1 | 2 | 3].range;
export const modeName = (kind: string) => (kind === 'proof' ? ui.proofsMode : ui.modeNames[kind as SessionKind]);

export const time = (seconds: number) =>
  String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
export const score = ({ points, max }: { points: number; max: number }) => (max ? number(points) + ' / ' + number(max) : '—');
export const percent = ({ points, max, pending }: { points: number; max: number; pending?: number | undefined }) =>
  max && !pending ? ui.common.percentOf(number((100 * points) / max)) : '—';
export const resultDuration = (result: SessionResult) => result.elapsedSeconds ?? resultTotals(result.entries).seconds;
export const sessionStatus = (result: SessionResult) =>
  result.timedOut ? ui.summary.timedOut : result.entries.length < result.planned ? ui.summary.endedEarly : ui.summary.finished;

/** Slides (P07–P12) link to their PDF; the P01–P06 problem collection is shown as plain text. */
export function SourceLink({ lecture, children }: { lecture: string; children: ComponentChildren }) {
  return lecture <= 'P06' ? (
    <>{children}</>
  ) : (
    <a href={sourceFor(lecture)} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

export function Metrics({ items }: { items: Array<[string, string | number]> }) {
  return (
    <dl class="metrics">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type KindEntry = ResultEntry & { kind: ResultEntry['kind'] };
