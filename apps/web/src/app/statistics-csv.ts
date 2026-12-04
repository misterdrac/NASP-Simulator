/** Every saved session item as one CSV row, with headers and labels in the page language. */
import { ui } from '@lang/ui.ts';
import { resultTotals } from '@nasp/study-core/v21/results.mjs';
import type { ResultEntry, SessionKind, SessionResult } from '@nasp/study-core';
import { kindOf } from './questions.ts';

export interface CsvLabels {
  session: (kind: SessionKind) => string;
  exam: (exam: number) => string;
  scope: (scope: string) => string;
}

/** Entries saved by older versions may lack their own kind; theory sessions hold theory questions, the rest problems. */
function itemKind(session: SessionKind, entry: ResultEntry): string {
  const kind = kindOf(session, entry);
  return kind === 'theory' || kind === 'proof' ? ui.csv.kinds[kind] : ui.csv.kinds.problems;
}

type Outcome = keyof typeof ui.csv.outcomes;

function outcomeOf(entry: ResultEntry): Outcome {
  const totals = resultTotals([entry]);
  if (totals.pending) return 'pending';
  if (totals.skipped) return 'skipped';
  if (totals.correct) return 'correct';
  return totals.partial ? 'partial' : 'wrong';
}

const plainText = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

/** Quotes a cell when needed; text starting like a formula is prefixed so spreadsheets show it as text. */
function cell(value: string | number | null): string {
  if (value === null) return '';
  if (typeof value === 'number') return value.toLocaleString(ui.locale, { useGrouping: false, maximumFractionDigits: 2 });
  const text = /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
  return /["\n\r;,]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

const isoMinutes = (time: number | null) => {
  if (!time) return '';
  const date = new Date(time);
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export function statisticsCsv(results: SessionResult[], labels: CsvLabels): string {
  const rows = [ui.csv.headers];
  for (const result of [...results].sort((a, b) => (a.finishedAt ?? 0) - (b.finishedAt ?? 0))) {
    for (const entry of result.entries) {
      rows.push(
        [
          isoMinutes(result.finishedAt),
          result.id,
          labels.session(result.kind),
          labels.exam(result.exam),
          labels.scope(result.scope),
          entry.problem.lecture,
          itemKind(result.kind, entry),
          plainText(entry.problem.title),
          ui.csv.outcomes[outcomeOf(entry)],
          entry.points,
          entry.problem.maxPoints,
          Math.round(entry.attempt.seconds)
        ].map(cell)
      );
    }
  }
  // The byte-order mark makes Excel read the file as UTF-8.
  return String.fromCharCode(0xfeff) + rows.map(row => row.join(ui.csv.separator)).join('\r\n') + '\r\n';
}

export function downloadCsv(text: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  link.download = `${ui.csv.fileName}-${isoMinutes(Date.now()).slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
}
