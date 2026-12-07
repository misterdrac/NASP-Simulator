/** Seasonal themes: one small animated character stands on the footer, at a random spot clear of the text, on every page. */
const star = 'M50 4 54 16 66 20 54 24 50 36 46 24 34 20 46 16Z';
const rays = (n: number, cx: number, cy: number, from: number, to: number, stroke: string, width: number) =>
  Array.from(
    { length: n },
    (_, k) =>
      `<path d="M${cx} ${cy - from}V${cy - to}" transform="rotate(${(k * 360) / n} ${cx} ${cy})" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`
  ).join('');
const petals = Array.from(
  { length: 6 },
  (_, k) => `<ellipse cx="50" cy="27" rx="7" ry="11" transform="rotate(${k * 60} 50 38)"/>`
).join('');
const lights = [
  [50, 38, '#ff5252'],
  [40, 62, '#ffd740'],
  [62, 66, '#40c4ff'],
  [30, 84, '#ffd740'],
  [70, 86, '#ff5252'],
  [52, 80, '#40c4ff']
]
  .map(
    ([x, y, c], i) => `<circle class="m-twinkle" style="animation-delay:${-i * 0.4}s" cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`
  )
  .join('');
const leaf = (x: number, c: string, d: number) =>
  `<g class="m-fall" style="--x:${x}px;animation-delay:${d}s"><path d="M0 9C0 3 4 0 10 0c0 6-3 9-10 9z" transform="translate(${44 + x / 3} 58)" fill="${c}"/></g>`;
const burst = (cx: number, cy: number, c: string, d: number, r: number) =>
  `<g class="m-burst" style="animation-delay:${d}s">${rays(12, cx, cy, r * 0.35, r, c, 3)}<circle cx="${cx}" cy="${cy}" r="2.5" fill="${c}"/></g>`;

export const mascots: Record<string, string | string[]> = {
  'season-spring': `<g class="m-grow"><rect x="48" y="38" width="4" height="62" rx="2" fill="#4c9a4c"/><ellipse cx="38" cy="72" rx="10" ry="5" transform="rotate(-25 38 72)" fill="#66bb6a"/><ellipse cx="62" cy="60" rx="10" ry="5" transform="rotate(25 62 60)" fill="#66bb6a"/></g><g class="m-bloom"><g fill="#f06292">${petals}</g><circle cx="50" cy="38" r="6" fill="#ffd54f"/></g>`,
  'season-summer': `<g class="m-spin">${rays(10, 50, 66, 30, 40, '#fbbf24', 4)}</g><circle cx="50" cy="66" r="22" fill="#fbbf24"/><circle cx="43" cy="62" r="2.6" fill="#7c4a03"/><circle cx="57" cy="62" r="2.6" fill="#7c4a03"/><path d="M41 72q9 8 18 0" stroke="#7c4a03" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  'season-autumn': `<path d="M45 100V62h10v38z" fill="#6d4c41"/><circle cx="50" cy="40" r="22" fill="#e8730c"/><circle cx="33" cy="52" r="15" fill="#d9480f"/><circle cx="67" cy="50" r="16" fill="#f4b41a"/><circle cx="50" cy="29" r="14" fill="#f4b41a"/>${leaf(-14, '#d9480f', 0)}${leaf(12, '#f4b41a', -1.4)}${leaf(2, '#8d5524', -2.7)}`,
  'season-winter': `<circle cx="50" cy="80" r="19" fill="#fff" stroke="#9bb8d3" stroke-width="2"/><circle cx="50" cy="55" r="14" fill="#fff" stroke="#9bb8d3" stroke-width="2"/><circle cx="50" cy="35" r="10" fill="#fff" stroke="#9bb8d3" stroke-width="2"/><path d="M33 52 20 42M67 52 80 42" stroke="#6d4c41" stroke-width="3" stroke-linecap="round"/><rect x="40" y="43" width="20" height="5" rx="2" fill="#d32f2f"/><path d="M47 45v10h5V45" fill="#d32f2f"/><path d="M50 36l9 2-9 2z" fill="#ff9800"/><circle cx="46" cy="32" r="1.6" fill="#222"/><circle cx="54" cy="32" r="1.6" fill="#222"/><rect x="41" y="18" width="18" height="10" rx="2" fill="#37474f"/><rect x="37" y="26" width="26" height="3" rx="1.5" fill="#37474f"/>`,
  'season-christmas': `<polygon points="50,12 72,46 28,46" fill="#2e7d32"/><polygon points="50,28 78,70 22,70" fill="#388e3c"/><polygon points="50,46 84,92 16,92" fill="#43a047"/><rect x="45" y="92" width="10" height="8" fill="#6d4c41"/><path d="${star}" transform="translate(0 -4)" fill="#ffd740"/>${lights}`,
  'season-halloween': [
    `<path d="M70 92Q94 86 86 62" stroke="#1f1530" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="50" cy="80" rx="22" ry="20" fill="#1f1530" stroke="#7e57c2" stroke-width="1.5"/><circle cx="50" cy="52" r="16" fill="#1f1530" stroke="#7e57c2" stroke-width="1.5"/><polygon points="36,44 38,28 48,38" fill="#1f1530" stroke="#7e57c2" stroke-width="1.5"/><polygon points="64,44 62,28 52,38" fill="#1f1530" stroke="#7e57c2" stroke-width="1.5"/><ellipse class="m-blink" cx="44" cy="52" rx="3" ry="4" fill="#ffd54f"/><ellipse class="m-blink" cx="56" cy="52" rx="3" ry="4" fill="#ffd54f"/><polygon points="36,38 50,4 64,38" fill="#6b21a8"/><ellipse cx="50" cy="38" rx="23" ry="5" fill="#4c1d95"/><rect x="40" y="30" width="20" height="4" fill="#fbbf24"/>`,
    `<g class="m-sway"><rect x="38" y="92" width="9" height="8" rx="2" fill="#222"/><rect x="53" y="92" width="9" height="8" rx="2" fill="#222"/><rect x="36" y="50" width="28" height="44" rx="6" fill="#1e3a5f" stroke="#7e9cc4" stroke-width="1.5"/><path d="M36 58 24 76M64 58 78 70" stroke="#1e3a5f" stroke-width="8" stroke-linecap="round"/><rect x="76" y="64" width="4" height="10" rx="1" fill="#6d4c41"/><polygon points="76,64 80,64 84,40 78,38" fill="#cfd8dc" stroke="#78909c"/><circle cx="50" cy="34" r="14" fill="#f1efe6" stroke="#9a9a9a" stroke-width="1.5"/><path d="M36 30C38 14 62 14 64 30 58 22 42 22 36 30z" fill="#2b1b12"/><ellipse class="m-blink" cx="44" cy="34" rx="3" ry="3.6" fill="#111"/><ellipse class="m-blink" cx="56" cy="34" rx="3" ry="3.6" fill="#111"/></g>`
  ],
  'season-easter': `<g class="m-hop"><ellipse cx="42" cy="22" rx="5" ry="16" fill="#fff" stroke="#b9a4d6" stroke-width="2"/><ellipse cx="58" cy="22" rx="5" ry="16" fill="#fff" stroke="#b9a4d6" stroke-width="2"/><ellipse cx="42" cy="24" rx="2.4" ry="10" fill="#f9a8d4"/><ellipse cx="58" cy="24" rx="2.4" ry="10" fill="#f9a8d4"/><ellipse cx="50" cy="78" rx="21" ry="20" fill="#fff" stroke="#b9a4d6" stroke-width="2"/><circle cx="50" cy="52" r="15" fill="#fff" stroke="#b9a4d6" stroke-width="2"/><circle cx="44" cy="50" r="2" fill="#333"/><circle cx="56" cy="50" r="2" fill="#333"/><path d="M47 56h6l-3 3z" fill="#f48fb1"/><ellipse cx="50" cy="84" rx="9" ry="11" fill="#f9a8d4"/><path d="M41 84q4-4 9 0t9 0" stroke="#fff" stroke-width="2" fill="none"/></g>`,
  'season-valentine': `<g class="m-flap"><ellipse cx="30" cy="48" rx="15" ry="8" transform="rotate(-30 30 48)" fill="#fff" stroke="#fda4af" stroke-width="2"/><ellipse cx="70" cy="48" rx="15" ry="8" transform="rotate(30 70 48)" fill="#fff" stroke="#fda4af" stroke-width="2"/></g><path d="M46 68 44 90M54 68 56 90" stroke="#ffd7b8" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="9" ry="13" fill="#ffd7b8"/><circle cx="50" cy="34" r="12" fill="#ffd7b8"/><circle cx="50" cy="23" r="5" fill="#f4b41a"/><circle cx="46" cy="34" r="1.5" fill="#333"/><circle cx="54" cy="34" r="1.5" fill="#333"/><path d="M76 28Q96 52 76 76" stroke="#8d5524" stroke-width="3" fill="none"/><path d="M76 28V76" stroke="#fff" stroke-width="1"/><path d="M58 52H86" stroke="#8d5524" stroke-width="2"/><path d="M88 52q-3-5-6 0 3 4 6 7 3-3 6-7-3-5-6 0z" transform="translate(-2 -3)" fill="#e11d48"/><g class="m-float"><path d="M50 12c-6-8-14 0-6 6l6 5 6-5c8-6 0-14-6-6z" transform="scale(.5) translate(50 0)" fill="#fb7185"/></g>`,
  'season-newyear': `${burst(50, 40, '#fbbf24', 0, 32)}${burst(24, 66, '#9ca3af', -1.3, 20)}${burst(78, 62, '#f472b6', -2.6, 22)}`,
  'season-carnival': `<g class="m-sway"><ellipse cx="78" cy="30" rx="6" ry="20" transform="rotate(35 78 30)" fill="#fbbf24"/><ellipse cx="22" cy="30" rx="6" ry="20" transform="rotate(-35 22 30)" fill="#2563eb"/><path d="M10 52Q50 30 90 52 88 78 66 74 56 72 50 66 44 72 34 74 12 78 10 52ZM22 56a11 7 0 1 0 22 0 11 7 0 1 0-22 0ZM56 56a11 7 0 1 0 22 0 11 7 0 1 0-22 0Z" fill-rule="evenodd" fill="#a21caf" stroke="#fbbf24" stroke-width="2"/></g>`
};

const container = () => document.querySelector<HTMLElement>('#season-mascot')!;

/** Picks a character (Halloween has two) and a spot in the footer strip, left or right of the centred footer text. */
function showMascot() {
  const art = mascots[document.documentElement.dataset.palette ?? ''];
  const chosen = Array.isArray(art) ? art[Math.floor(Math.random() * art.length)] : art;
  container().innerHTML = chosen ? `<svg viewBox="0 0 100 100" aria-hidden="true">${chosen}</svg>` : '';
}

export function moveMascot() {
  container().style.left = (Math.random() < 0.5 ? 2 + Math.random() * 26 : 70 + Math.random() * 24) + '%';
  showMascot();
}

export function mountSeason() {
  moveMascot();
  new MutationObserver(showMascot).observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
}
