export const TARGET_SECONDS = 15 * 60;

export function shuffle(values, rng = Math.random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const pick = (rng, items) => items[Math.floor(rng() * items.length)];
export const int = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
export const number = value => new Intl.NumberFormat('hr-HR', { maximumFractionDigits: 2, useGrouping: false }).format(value);
export const math = s => '<span class="math">' + s + '</span>';
export const table = (headers, rows, caption) => '<div class="table-scroll"><table class="data-table"><caption>' + caption
  + '</caption><thead><tr>' + headers.map(x => '<th scope="col">' + x + '</th>').join('')
  + '</tr></thead><tbody>' + rows.map(([lead, ...cells]) => '<tr><th scope="row">' + lead + '</th>'
    + cells.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';

export const numeric = (label, answer, decimals = false) => ({ type: 'number', label, answer, decimals });
export const single = (label, answer, alternatives, rng) => ({ type: 'single', label, answer, options: shuffle([answer, ...alternatives], rng) });
export const multi = (label, claims) => ({ type: 'multi', label, options: claims.map(([expression]) => expression), answer: claims.filter(([, correct]) => correct).map(([expression]) => expression) });

