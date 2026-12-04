import { math, number, table } from './problem-format.mjs';
import { huffmanMerges, prefixTable, prefixTrace } from './problems.mjs';
import { dijkstra, kruskal } from './later-problems.mjs';
import { equation, fraction, notation, power, subscript } from './math-html.mjs';

export const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const integer = (label, value, min, max) => ({ label, value, min, max });
const text = (label, value) => ({ label, value });
const choice = (label, value, options) => ({ label, value, options });
const bold = value => '<strong>' + value + '</strong>';
const displayInfinity = value => Number.isFinite(value) ? value : '∞';

function integerList(raw, { min, max, from, to }) {
  const values = raw.trim().split(/[\s,]+/).filter(Boolean).map(Number);
  if (values.length < min || values.length > max || values.some(v => !Number.isInteger(v) || v < from || v > to)) {
    throw new RangeError(`Unesi ${min === max ? min : min + '–' + max} cijelih brojeva od ${from} do ${to}, odvojenih zarezom ili razmakom.`);
  }
  return values;
}

function masterLab(b, tree = false) {
  return {
    fields: {
      a: integer('Broj poziva a', 3, 1, 24),
      b: integer('Djelitelj b', b, 2, 8),
      d: integer('Eksponent d', 2, 0, 5),
      ...(tree ? { levels: integer('Dubina L', 3, 1, 5) } : {})
    },
    solve({ a, b, d, levels }) {
      const work = d === 0 ? '1' : d === 1 ? 'n' : power('n', d);
      const denom = b ** d;
      const relation = a < denom ? '<' : a > denom ? '>' : '=';
      const result = a < denom ? work : a > denom ? power('n', [subscript('log', b), a])
        : d === 0 ? [subscript('log', b), 'n'] : [work, '·', subscript('log', b), 'n'];
      const steps = [
        `Očitaj a = ${a}, b = ${b} i ${notation('f(n) =', work)}.`,
        'Uvrsti a, b i d u omjer cijena.'
          + equation('R =', fraction('a', power('b', 'd')), '=', fraction(a, power(b, d)), '=', fraction(a, denom), relation, 1)
      ];
      if (tree) {
        const n = BigInt(b) ** BigInt(levels);
        const rows = Array.from({ length: levels + 1 }, (_, level) => {
          const nodes = BigInt(a) ** BigInt(level);
          const size = n / BigInt(b) ** BigInt(level);
          return [level, String(nodes), String(size), String(nodes * size ** BigInt(d))];
        });
        steps.push(`Unutarnja razina i ima a<sup>i</sup> poziva veličine n/b<sup>i</sup>. Za n = ${n} i T(1) = 1 dobiješ ` +
          table(['i', 'Poziva', 'Veličina', 'Cijena razine'], rows, 'Cijena po razinama, uključujući listove'));
      }
      const reason = a < denom ? 'Cijena razine pada geometrijski, pa zbroj ima red cijene korijena.'
        : a > denom ? 'Cijena razine raste geometrijski, pa zbroj ima red cijene listova.'
        : 'Svaka razina ima isti red cijene. Ukupno ima Θ(log n) razina.';
      steps.push(reason + ' Zato vrijedi' + equation('T(n) ∈ Θ(', result, ')'));
      return { prompt: `Odredi red rasta za ${notation('T(n) =', a, 'T(', fraction('n', b), ') +', work)} uz T(1) = 1.`, steps };
    }
  };
}

function stringLab(edit) {
  return {
    fields: { a: text('Niz A', edit ? 'AB' : 'ABC'), b: text('Niz B', edit ? 'AC' : 'ACB') },
    solve({ a, b }) {
      const A = [...a.trim()], B = [...b.trim()];
      if (A.length > 10 || B.length > 10) throw new RangeError('Unesi do 10 znakova po nizu.');
      const d = prefixTable(A, B, edit);
      const trace = prefixTrace(A, B, d, edit);
      const m = A.length, n = B.length;
      const name = edit ? 'E' : 'c';
      const grid = table([name + '(i,j)', '∅', ...B.map(escapeHtml)],
        d.map((row, i) => [i ? escapeHtml(A[i - 1]) : '∅', ...row]), 'Prefiksi A po retcima, prefiksi B po stupcima');
      const sample = m && n ? ` Prva unutarnja ćelija je ${name}(1,1) = ${d[1][1]}.` : '';
      return {
        prompt: `${edit ? 'Izračunaj udaljenost uređivanja' : 'Odredi najdulji zajednički podniz'} za A = ${bold(escapeHtml(a.trim() || '∅'))} i B = ${bold(escapeHtml(b.trim() || '∅'))}.`,
        steps: [
          edit ? 'Postavi E(i,0) = i i E(0,j) = j.' : 'Postavi c(i,0) = 0 i c(0,j) = 0.',
          (edit ? 'Uzmi minimum troškova brisanja, dodavanja i dijagonale. Dijagonala košta 0 za jednake znakove, inače 1.'
            : 'Ako su završni znakovi jednaki, uzmi dijagonalu + 1. Inače uzmi veći od gornje i lijeve ćelije.') + sample + grid,
          `${name}(${m},${n}) = ${bold(d[m][n])}. Povratni put je ${math(trace.path.join(' → '))}.`,
          edit ? `Jedno optimalno poravnanje je <code>${escapeHtml(trace.top || '∅')} / ${escapeHtml(trace.bottom || '∅')}</code>. Ima ${bold(trace.path.length - 1)} stupaca.`
            : `Jedan najdulji zajednički podniz je ${bold(escapeHtml(trace.top || '∅'))}, duljine ${bold(d[m][n])}.`
        ]
      };
    }
  };
}

function huffmanLab(initial) {
  return {
    fields: { weights: text('Frekvencije znakova', initial), bits: integer('Izvorni bitovi po znaku', 8, 1, 16) },
    solve({ weights, bits }) {
      const frequencies = integerList(weights, { min: 2, max: 12, from: 1, to: 999 });
      if (2 ** bits < frequencies.length) throw new RangeError('Povećaj broj izvornih bitova da stanu svi različiti znakovi.');
      const merges = huffmanMerges(frequencies);
      const total = merges.reduce((sum, [, , weight]) => sum + weight, 0);
      const length = frequencies.reduce((sum, frequency) => sum + frequency, 0);
      const size = length * bits;
      const percent = total / size * 100;
      return {
        prompt: `Znakovi imaju frekvencije ${bold(frequencies.join(', '))}. Izračunaj Huffmanovu cijenu uz izvornih ${bits} bitova po znaku.`,
        steps: [
          ...merges.map(([left, right, sum]) => `Spoji dvije najmanje težine. U red vrati ${math(`${left} + ${right} = ${sum}`)}.`),
          `Zbroj težina spajanja je ${merges.map(merge => merge[2]).join(' + ')} = ${bold(total)} bitova.`,
          `Izvorno je ${length} · ${bits} = ${size} bitova. Kodirani udio i smanjenje su`
            + equation(fraction(total, size), '· 100 % ≈', number(percent), '%')
            + equation('100 % −', number(percent), '% ≈', number(100 - percent), '%')
        ]
      };
    }
  };
}

function bTreeLevels(root) {
  const levels = [];
  function visit(node, level) {
    (levels[level] ??= []).push('[' + node.keys.join(' | ') + ']');
    for (const child of node.children) visit(child, level + 1);
  }
  visit(root, 0);
  return table(['Razina', 'Čvorišta slijeva nadesno'], levels.map((nodes, level) =>
    [level, math(nodes.join(' &nbsp; '))]), 'B-stablo');
}

function bTreeSteps(order, keys) {
  let root = { keys: [], children: [] };
  const included = new Set();
  return keys.map(key => {
    if (included.has(key)) return `Ključ ${key} već je u stablu. ` + bTreeLevels(root);
    included.add(key);
    const promotions = [];
    function insert(node) {
      const firstLarger = node.keys.findIndex(value => value > key);
      const i = firstLarger < 0 ? node.keys.length : firstLarger;
      if (node.children.length) {
        const split = insert(node.children[i]);
        if (split) {
          node.keys.splice(i, 0, split.median);
          node.children.splice(i, 1, split.left, split.right);
        }
      } else {
        node.keys.splice(i, 0, key);
      }
      if (node.keys.length < order) return null;
      const middle = Math.floor(order / 2);
      const median = node.keys[middle];
      promotions.push(`Čvorište [${node.keys.join(', ')}] se prepunilo. Promakni srednji ključ ${bold(median)}.`);
      return {
        median,
        left: { keys: node.keys.slice(0, middle), children: node.children.slice(0, middle + 1) },
        right: { keys: node.keys.slice(middle + 1), children: node.children.slice(middle + 1) }
      };
    }
    const split = insert(root);
    if (split) root = { keys: [split.median], children: [split.left, split.right] };
    return `Umetni ${bold(key)} u sortirani položaj. ` + promotions.join(' ') + bTreeLevels(root);
  });
}

const graphVertices = ['A', 'B', 'C', 'D'];
const spanningEdges = [['A', 'B'], ['B', 'C'], ['A', 'C'], ['C', 'D'], ['A', 'D']];
const edgeName = ([a, b]) => a + b;

function primFromD(edges) {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  const included = new Set(['D']);
  const chosen = [];
  const steps = [];
  while (included.size < graphVertices.length) {
    const edge = sorted.find(([a, b]) => included.has(a) !== included.has(b));
    const [a, b, w] = edge;
    steps.push(`Iz skupa {${[...included].join(', ')}} uzmi najlakši izlazni luk ${bold(a + b)} težine ${w}.`);
    chosen.push(edge);
    included.add(a).add(b);
  }
  return { chosen, steps };
}

function circuit(x1, x2) {
  const y = x1 & x2;
  return { y, z: 1 - y };
}

const skipExampleLevels = [[2, 4, 5, 7, 8, 11], [2, 5, 8], [2, 8]];
const skipLevel = index => `L<sub>${index + 1}</sub>`;

function skipListTable(levels, caption, focus) {
  const rows = levels.map((keys, index) => [
    skipLevel(index), ['Glava', ...keys.map(key => key === focus ? bold(key) : key), 'Rep'].join(' → ')
  ]);
  return table(['Razina', 'Ključevi redom'], rows.reverse(), caption);
}

function skipListSearch(levels, target) {
  const steps = [];
  let current = -Infinity;
  for (let index = levels.length - 1; index >= 0; index--) {
    const level = levels[index];
    const start = current === -Infinity ? 'glava' : current;
    const moved = level.filter(key => key > current && key <= target);
    current = moved.at(-1) ?? current;
    const path = moved.length ? `Na ${skipLevel(index)} idi desno ${bold([start, ...moved].join(' → '))}.`
      : `Na ${skipLevel(index)} ostani na ${current === -Infinity ? 'glavi' : 'ključu ' + current}.`;
    if (current === target) {
      steps.push(path + ` To je traženi ključ ${bold(target)}.`);
      break;
    }
    const next = level.find(key => key > current);
    const reason = next === undefined ? ' Sljedeći je rep.' : ` Sljedeći ključ ${next} veći je od ${target}.`;
    const end = index ? ` Spusti se iz trenutačnog čvorišta u ${skipLevel(index - 1)}.` : ' Na L₁ više nema kamo dolje. Ključ nije pronađen.';
    steps.push(path + reason + end);
  }
  return steps;
}

export const lectureLabs = {
  duplicate: {
    fields: { n: integer('Najveći broj n', 4, 2, 24), duplicate: integer('Ponovljeni broj', 3, 1, 24) },
    solve({ n, duplicate }) {
      if (duplicate > n) throw new RangeError('Ponovljeni broj mora biti između 1 i n.');
      const values = Array.from({ length: n }, (_, i) => i + 1);
      values.splice(duplicate, 0, duplicate);
      const expected = n * (n + 1) / 2;
      const actual = expected + duplicate;
      return {
        prompt: `Nađi redundantni broj u nizu ${math('[' + values.join(', ') + ']')}.`,
        steps: [
          `Zbroj ulaza je ${values.join(' + ')} = ${actual}.`,
          'Očekivani zbroj bez viška dobiješ formulom za zbroj prvih n brojeva.'
            + equation(fraction('n(n+1)', 2), '=', fraction([n, '·', n + 1], 2), '=', expected),
          'Oduzmi očekivani zbroj. Razlika je ponovljeni broj.' + equation(actual, '−', expected, '=', duplicate)
        ]
      };
    }
  },
  polynomial: {
    fields: { a: integer('Koeficijent uz n²', 3, 1, 30), b: integer('Koeficijent uz n', 5, 0, 30), c: integer('Konstanta', 7, 0, 30) },
    solve({ a, b, c }) {
      const f = `${a}n² + ${b}n + ${c}`;
      return { prompt: `Dokaži da je ${math(f)} ∈ Θ(n²).`, steps: [
        'Za n ≥ 1 vrijedi n ≤ n² i 1 ≤ n².',
        `${math(`${a}n² ≤ ${f} ≤ (${a} + ${b} + ${c})n² = ${a + b + c}n²`)}.`,
        `Uzmi c₁ = ${a}, c₂ = ${a + b + c} i n₀ = 1. Time dobiješ ${bold('Θ(n²)')}.`
      ] };
    }
  },
  master: masterLab(2),
  recursionTree: masterLab(4, true),
  annihilator: {
    fields: { start: integer('T(0)', 0, -20, 20), next: integer('T(1)', 1, -20, 20), forcing: integer('Konstanta k', 2, -20, 20) },
    solve({ start, next, forcing }) {
      const t2 = 4 * next - 3 * start + forcing;
      const delta1 = next - start;
      const delta2 = t2 - next;
      const C = (delta2 - delta1) / 4;
      const B = delta1 - 2 * C;
      const A = start - C;
      const t = forcing < 0 ? ' − ' + -forcing : ' + ' + forcing;
      return { prompt: `Riješi T(n) = 4T(n−1) − 3T(n−2)${t}, uz T(0) = ${start} i T(1) = ${next}.`, steps: [
        'Očitaj homogeni polinom Q(L) = L² − 4L + 3 = (L−1)(L−3).',
        forcing ? 'Konstanta dodaje faktor L−1. Opći oblik je A + Bn + C·3<sup>n</sup>.'
          : 'Homogeno rješenje ima oblik A + C·3<sup>n</sup>. U sljedećem računu koristi B = 0.',
        `T(2) = 4·(${next}) − 3·(${start})${t} = ${t2}. Iz susjednih početnih jednadžbi dobiješ B + 2C = ${delta1} i B + 6C = ${delta2}.`,
        `Oduzmi razlike. 4C = ${delta2} − (${delta1}) = ${delta2 - delta1}, pa je C = ${number(C)}. Zatim B = ${delta1} − 2·(${number(C)}) = ${number(B)}, a A = ${start} − (${number(C)}) = ${number(A)}.`,
        `Rješenje je ${bold(`T(n) = ${number(A)} + (${number(B)})n + (${number(C)})·3<sup>n</sup>`)}.`
      ] };
    }
  },
  edit: stringLab(true),
  lcs: stringLab(false),
  huffman: huffmanLab('5, 7, 10'),
  huffmanEqual: huffmanLab('1, 1, 1, 1, 1, 1, 1, 1, 1, 1'),
  counter: {
    fields: { bits: integer('Broj bitova', 3, 1, 8), times: integer('Broj inkremenata', 4, 1, 20) },
    solve({ bits, times }) {
      const states = Array.from({ length: times + 1 }, (_, i) => (i % 2 ** bits).toString(2).padStart(bits, '0'));
      let total = 0;
      const steps = states.slice(1).map((current, i) => {
        const previous = states[i];
        const cost = [...current].filter((bit, j) => bit !== previous[j]).length;
        const before = [...previous].filter(bit => bit === '1').length;
        const after = [...current].filter(bit => bit === '1').length;
        total += cost;
        return `<code>${previous} → ${current}</code>. Stvarni trošak c = ${bold(cost)}. Potencijal se mijenja od ${before} do ${after}, pa je a = ${cost} + ${after} − ${before} = ${cost + after - before}.`;
      });
      return {
        prompt: `Povećaj ${bits}-bitni brojač od nule ${times} puta i prebroji promjene bitova.`,
        steps: [...steps, `Ukupno ${bold(total)} promjena. Bit i mijenja se jednom po svakih ${notation(power(2, 'i'))} inkremenata. Zbroji cijele dijelove.`
          + equation(Array.from({ length: bits }, (_, i) => Math.floor(times / 2 ** i)).join(' + '), '=', total)]
      };
    }
  },
  hash: {
    fields: { m: integer('Broj pretinaca m', 7, 2, 12), keys: text('Ključevi redom', '10, 17, 24, 5'), search: integer('Potraži i obriši ključ', 17, 0, 999) },
    solve({ m, keys, search }) {
      const values = integerList(keys, { min: 1, max: 12, from: 0, to: 999 });
      if (new Set(values).size !== values.length) throw new RangeError('Unesi različite ključeve.');
      const buckets = Array.from({ length: m }, () => []);
      const steps = values.map(value => {
        const index = value % m;
        buckets[index].unshift(value);
        return `${value} mod ${m} = ${index}. CH-Insert dodaje na glavu, pa T[${index}] glasi ${bold(buckets[index].join(' → '))}.`;
      });
      const bucket = search % m;
      const chain = buckets[bucket];
      const index = chain.indexOf(search);
      const read = index < 0 ? chain : chain.slice(0, index + 1);
      const remaining = chain.filter(key => key !== search);
      return {
        prompt: `Umetni ${bold(values.join(', '))} za h(k) = k mod ${m}. Zatim potraži ključ ${search} i obriši ga ako postoji.`,
        steps: [...steps,
          'Očitaj lance i izračunaj faktor popunjenosti.' + equation('α =', fraction('n', 'm'), '=', fraction(values.length, m)) +
            table(['Pretinac', 'Lanac'], buckets.map((bucket, i) => [i, bucket.join(' → ') || '∅']), 'Hash tablica'),
          `CH-Search(${search}) ide u T[${bucket}]. ${read.length ? 'Ispituje ' + read.join(' → ') + '. ' : ''}${index < 0 ? 'Ključ nije pronađen.' : 'Ključ je pronađen.'}`,
          index < 0 ? 'Nema zapisa za brisanje jer je traženje vratilo NULL.'
            : `CH-Delete uklanja pronađeni zapis. Pretinac T[${bucket}] sada sadrži ${bold(remaining.join(' → ') || '∅')}.`]
      };
    }
  },
  skipList: {
    fields: {
      target: integer('Potraži ključ', 7, 0, 99),
      key: integer('Novi ključ', 6, 0, 99),
      promotions: integer('Uspješna podizanja', 2, 0, 3),
      remove: integer('Obriši ključ', 5, 0, 99)
    },
    solve({ target, key, promotions, remove }) {
      if (skipExampleLevels[0].includes(key)) throw new RangeError('Novi ključ već postoji. Za dodavanje odaberi drugi ključ.');
      const height = promotions + 1;
      const levels = Array.from({ length: Math.max(height, skipExampleLevels.length) }, (_, index) => skipExampleLevels[index] ?? []);
      const inserted = levels.map((keys, index) => index < height ? [...keys, key].sort((a, b) => a - b) : keys);
      const positions = levels.slice(0, height).map((keys, index) => {
        const previous = keys.filter(value => value < key).at(-1);
        return `u ${skipLevel(index)} iza ${previous === undefined ? 'glave' : 'ključa ' + previous}`;
      });
      const duplicates = inserted.flatMap((keys, index) => keys.includes(remove) ? [skipLevel(index)] : []);
      const result = inserted.map(keys => keys.filter(value => value !== remove));
      const promotionText = ['bez podizanja', 'uz jedno podizanje', 'uz dva podizanja', 'uz tri podizanja'][promotions];
      return {
        prompt: `<p>Nađi ${bold(target)}. Zatim umetni ${bold(key)} ${promotionText} i obriši ${bold(remove)} ako postoji.</p>`
          + skipListTable(skipExampleLevels, 'Početna preskočna lista'),
        steps: [
          ...skipListSearch(skipExampleLevels, target),
          `Umetni ${bold(key)} ${positions.join(', ')}. Prvi neuspjeh zaustavlja kopiranje na iduću razinu.`
            + skipListTable(inserted, `Nakon dodavanja ključa ${key}`, key),
          duplicates.length
            ? `Ključ ${bold(remove)} je u ${duplicates.join(', ')}. Ukloni ga iz svake od tih lista i spoji njegove susjede.`
              + skipListTable(result, `Nakon brisanja ključa ${remove}`)
            : `Ključa ${remove} nema u L₁, pa nema ni kopija iznad nje. Brisanje se ne izvršava.`
        ]
      };
    }
  },
  traversal: {
    fields: { order: choice('Redoslijed', 'PREORDER', ['PREORDER', 'INORDER', 'POSTORDER']) },
    solve({ order }) {
      const children = { A: ['B', 'C', 'D'], B: ['E'], C: [], D: [], E: [] };
      const visited = [];
      function walk(node) {
        const subtrees = children[node];
        if (order === 'PREORDER') visited.push(node);
        if (order === 'INORDER' && subtrees.length) walk(subtrees[0]);
        if (order === 'INORDER') visited.push(node);
        for (const child of order === 'INORDER' ? subtrees.slice(1) : subtrees) walk(child);
        if (order === 'POSTORDER') visited.push(node);
      }
      walk('A');
      return {
        prompt: `Obiđi stablo algoritmom ${bold(order)}. Korijen A ima djecu B, C i D. B ima dijete E.`,
        steps: [order === 'PREORDER' ? 'Posjeti čvorište pri ulasku, prije djece.'
          : order === 'INORDER' ? 'Posjeti čvorište nakon obilaska prvog djeteta, pa obiđi ostalu djecu.'
          : 'Posjeti čvorište nakon što obiđeš svu njegovu djecu.',
        ...visited.map((node, i) => `Posjeti ${bold(node)}. Dosadašnji redoslijed je ${math(visited.slice(0, i + 1).join(' → '))}.`)]
      };
    }
  },
  bTree: {
    fields: { order: choice('Red m', '5', ['3', '5', '7', '9']), keys: text('Ključevi redom', '1, 12, 8, 2, 25') },
    solve({ order, keys }) {
      const values = integerList(keys, { min: 1, max: 16, from: -999, to: 999 });
      return { prompt: `U B-stablo reda ${order} dodaj ${bold(values.join(', '))}.`, steps: [
        `Čvorište može imati najviše ${Number(order) - 1} ključeva. Kad ih nakupi ${order}, razdijeli ga oko srednjeg ključa.`,
        ...bTreeSteps(Number(order), values)
      ] };
    }
  },
  spanning: {
    fields: { method: choice('Algoritam', 'Kruskal', ['Kruskal', 'Prim iz D']), weights: text('Težine redom AB, BC, AC, CD, AD', '1, 2, 3, 4, 7') },
    solve({ method, weights }) {
      const values = integerList(weights, { min: 5, max: 5, from: -99, to: 99 });
      const edges = spanningEdges.map(([a, b], i) => [a, b, values[i]]);
      let result;
      if (method === 'Kruskal') {
        const { sorted, chosen, explain } = kruskal(graphVertices, edges);
        result = { chosen, steps: [
          'Sortiraj lukove uzlazno. ' + sorted.map(edge => edgeName(edge) + ' (' + edge[2] + ')').join(', ') + '.',
          ...explain.slice(0, sorted.indexOf(chosen.at(-1)) + 1)
        ] };
      } else {
        result = primFromD(edges);
      }
      const weightsUsed = result.chosen.map(edge => edge[2]);
      return {
        prompt: `Odredi minimalno razapeto stablo. ${math(edges.map(edge => edgeName(edge) + ' = ' + edge[2]).join(', '))}.`,
        steps: [...result.steps, `Odabrani lukovi su ${bold(result.chosen.map(edgeName).join(', '))}. Ukupna težina je ${weightsUsed.join(' + ')} = ${bold(weightsUsed.reduce((sum, w) => sum + w, 0))}.`]
      };
    }
  },
  dijkstra: {
    fields: { ab: integer('Težina A → B', 5, 0, 99), ac: integer('Težina A → C', 2, 0, 99), cb: integer('Težina C → B', 1, 0, 99) },
    solve({ ab, ac, cb }) {
      const { dist, pred, steps } = dijkstra(['A', 'B', 'C'], [['A', 'B', ab], ['A', 'C', ac], ['C', 'B', cb]], 'A');
      return {
        prompt: `Odredi najkraći put iz A u B. Težine su A → B = ${ab}, A → C = ${ac} i C → B = ${cb}.`,
        steps: ['Postavi dist(A) = 0, dist(B) = dist(C) = ∞.', ...steps,
          `Prati prethodnike od B do A. Put je ${bold(pred.B === 'A' ? 'A → B' : 'A → C → B')}, cijene ${bold(dist.B)}.`]
      };
    }
  },
  floyd: {
    fields: { ab: integer('Težina A → B', 3, -99, 99), bc: integer('Težina B → C', 2, -99, 99), ac: integer('Težina A → C', 8, -99, 99) },
    solve({ ab, bc, ac }) {
      const d = [[0, ab, ac], [Infinity, 0, bc], [Infinity, Infinity, 0]];
      const vertices = ['A', 'B', 'C'];
      const grid = () => table(['Iz / U', ...vertices], d.map((row, i) => [vertices[i], ...row.map(displayInfinity)]), 'Matrica udaljenosti');
      const steps = ['Upiši nule na dijagonalu, težine izravnih lukova i ∞ drugdje.' + grid()];
      for (let k = 0; k < d.length; k++) {
        for (let i = 0; i < d.length; i++) {
          for (let j = 0; j < d.length; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        }
        steps.push(k === 1 ? `Preko B dobiješ d(A,C) = min(${ac}, ${ab} + (${bc})) = ${bold(d[0][2])}.` + grid()
          : `Posrednik ${vertices[k]} ne skraćuje nijedan put.`);
      }
      return { prompt: `Izračunaj udaljenosti za A → B = ${ab}, B → C = ${bc}, A → C = ${ac}.`, steps };
    }
  },
  circuit: {
    fields: { x1: choice('Ulaz x₁', '0', ['0', '1']), x2: choice('Ulaz x₂', '1', ['0', '1']) },
    solve({ x1, x2 }) {
      const { y, z } = circuit(Number(x1), Number(x2));
      const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => {
        const evaluated = circuit(a, b);
        const row = [a, b, evaluated.y, evaluated.z, evaluated.z];
        return a === Number(x1) && b === Number(x2) ? row.map(bold) : row;
      });
      return {
        prompt: `Za krug y = x₁ ∧ x₂, z = ¬y, provjeri je li ulaz (${x1}, ${x2}) svjedok ispunjivosti.`,
        steps: [
          `Prva vrata daju y = ${x1} ∧ ${x2} = ${bold(y)}. Zatim z = ¬${y} = ${bold(z)}.`,
          'SAT formula je ' + math('(y ⇔ (x₁ ∧ x₂)) ∧ (z ⇔ ¬y) ∧ z') + '. Prve dvije ekvivalencije provjeravaju vrata, a završni z traži izlaz 1.',
          (z ? 'Zadani ulaz jest svjedok jer je izlaz 1.' : 'Ovaj ulaz daje z = 0. U tablici pronađi ulaz sa z = 1.') +
            table(['x₁', 'x₂', 'y', 'z', 'F'], rows, 'Redak odabranog ulaza je podebljan')
        ]
      };
    }
  }
};
