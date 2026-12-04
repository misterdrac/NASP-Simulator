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
    throw new RangeError(`Gib ${min === max ? min : min + '–' + max} ganze Zahlen von ${from} bis ${to} ein, getrennt durch Komma oder Leerzeichen.`);
  }
  return values;
}

function masterLab(b, tree = false) {
  return {
    fields: {
      a: integer('Anzahl der Aufrufe a', 3, 1, 24),
      b: integer('Teiler b', b, 2, 8),
      d: integer('Exponent d', 2, 0, 5),
      ...(tree ? { levels: integer('Tiefe L', 3, 1, 5) } : {})
    },
    solve({ a, b, d, levels }) {
      const work = d === 0 ? '1' : d === 1 ? 'n' : power('n', d);
      const denom = b ** d;
      const relation = a < denom ? '<' : a > denom ? '>' : '=';
      const result = a < denom ? work : a > denom ? power('n', [subscript('log', b), a])
        : d === 0 ? [subscript('log', b), 'n'] : [work, '·', subscript('log', b), 'n'];
      const steps = [
        `Lies a = ${a}, b = ${b} und ${notation('f(n) =', work)}.`,
        'Setze a, b und d in das Kostenverhältnis ein.'
          + equation('R =', fraction('a', power('b', 'd')), '=', fraction(a, power(b, d)), '=', fraction(a, denom), relation, 1)
      ];
      if (tree) {
        const n = BigInt(b) ** BigInt(levels);
        const rows = Array.from({ length: levels + 1 }, (_, level) => {
          const nodes = BigInt(a) ** BigInt(level);
          const size = n / BigInt(b) ** BigInt(level);
          return [level, String(nodes), String(size), String(nodes * size ** BigInt(d))];
        });
        steps.push(`Die innere Ebene i hat a<sup>i</sup> Aufrufe der Größe n/b<sup>i</sup>. Für n = ${n} und T(1) = 1 erhältst du ` +
          table(['i', 'Aufrufe', 'Größe', 'Ebenenkosten'], rows, 'Kosten pro Ebene, einschließlich der Blätter'));
      }
      const reason = a < denom ? 'Die Ebenenkosten fallen geometrisch, daher hat die Summe die Größenordnung der Wurzelkosten.'
        : a > denom ? 'Die Ebenenkosten wachsen geometrisch, daher hat die Summe die Größenordnung der Blattkosten.'
        : 'Jede Ebene hat dieselbe Kostenordnung. Insgesamt gibt es Θ(log n) Ebenen.';
      steps.push(reason + ' Daher gilt' + equation('T(n) ∈ Θ(', result, ')'));
      return { prompt: `Bestimme die Wachstumsordnung von ${notation('T(n) =', a, 'T(', fraction('n', b), ') +', work)} mit T(1) = 1.`, steps };
    }
  };
}

function stringLab(edit) {
  return {
    fields: { a: text('Zeichenkette A', edit ? 'AB' : 'ABC'), b: text('Zeichenkette B', edit ? 'AC' : 'ACB') },
    solve({ a, b }) {
      const A = [...a.trim()], B = [...b.trim()];
      if (A.length > 10 || B.length > 10) throw new RangeError('Gib höchstens 10 Zeichen pro Zeichenkette ein.');
      const d = prefixTable(A, B, edit);
      const trace = prefixTrace(A, B, d, edit);
      const m = A.length, n = B.length;
      const name = edit ? 'E' : 'c';
      const grid = table([name + '(i,j)', '∅', ...B.map(escapeHtml)],
        d.map((row, i) => [i ? escapeHtml(A[i - 1]) : '∅', ...row]), 'Präfixe von A zeilenweise, Präfixe von B spaltenweise');
      const sample = m && n ? ` Die erste innere Zelle ist ${name}(1,1) = ${d[1][1]}.` : '';
      return {
        prompt: `${edit ? 'Berechne die Editierdistanz' : 'Bestimme die längste gemeinsame Teilfolge'} für A = ${bold(escapeHtml(a.trim() || '∅'))} und B = ${bold(escapeHtml(b.trim() || '∅'))}.`,
        steps: [
          edit ? 'Setze E(i,0) = i und E(0,j) = j.' : 'Setze c(i,0) = 0 und c(0,j) = 0.',
          (edit ? 'Nimm das Minimum der Kosten für Löschen, Einfügen und Diagonale. Die Diagonale kostet 0 bei gleichen Zeichen, sonst 1.'
            : 'Sind die letzten Zeichen gleich, nimm die Diagonale + 1. Andernfalls nimm das Größere von oberer und linker Zelle.') + sample + grid,
          `${name}(${m},${n}) = ${bold(d[m][n])}. Der Rückverfolgungspfad ist ${math(trace.path.join(' → '))}.`,
          edit ? `Eine optimale Anordnung ist <code>${escapeHtml(trace.top || '∅')} / ${escapeHtml(trace.bottom || '∅')}</code>. Sie hat ${bold(trace.path.length - 1)} Spalten.`
            : `Eine längste gemeinsame Teilfolge ist ${bold(escapeHtml(trace.top || '∅'))} mit der Länge ${bold(d[m][n])}.`
        ]
      };
    }
  };
}

function huffmanLab(initial) {
  return {
    fields: { weights: text('Zeichenhäufigkeiten', initial), bits: integer('Ursprüngliche Bits pro Zeichen', 8, 1, 16) },
    solve({ weights, bits }) {
      const frequencies = integerList(weights, { min: 2, max: 12, from: 1, to: 999 });
      if (2 ** bits < frequencies.length) throw new RangeError('Erhöhe die Anzahl der ursprünglichen Bits, damit alle verschiedenen Zeichen passen.');
      const merges = huffmanMerges(frequencies);
      const total = merges.reduce((sum, [, , weight]) => sum + weight, 0);
      const length = frequencies.reduce((sum, frequency) => sum + frequency, 0);
      const size = length * bits;
      const percent = total / size * 100;
      return {
        prompt: `Die Zeichen haben die Häufigkeiten ${bold(frequencies.join(', '))}. Berechne die Huffman-Kosten bei ${bits} ursprünglichen Bits pro Zeichen.`,
        steps: [
          ...merges.map(([left, right, sum]) => `Verschmelze die beiden kleinsten Gewichte. Lege ${math(`${left} + ${right} = ${sum}`)} zurück in die Warteschlange.`),
          `Die Summe der Verschmelzungsgewichte ist ${merges.map(merge => merge[2]).join(' + ')} = ${bold(total)} Bits.`,
          `Ursprünglich sind es ${length} · ${bits} = ${size} Bits. Kodierter Anteil und Einsparung betragen`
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
  return table(['Ebene', 'Knoten von links nach rechts'], levels.map((nodes, level) =>
    [level, math(nodes.join(' &nbsp; '))]), 'B-Baum');
}

function bTreeSteps(order, keys) {
  let root = { keys: [], children: [] };
  const included = new Set();
  return keys.map(key => {
    if (included.has(key)) return `Der Schlüssel ${key} ist bereits im Baum. ` + bTreeLevels(root);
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
      promotions.push(`Der Knoten [${node.keys.join(', ')}] ist übergelaufen. Befördere den mittleren Schlüssel ${bold(median)}.`);
      return {
        median,
        left: { keys: node.keys.slice(0, middle), children: node.children.slice(0, middle + 1) },
        right: { keys: node.keys.slice(middle + 1), children: node.children.slice(middle + 1) }
      };
    }
    const split = insert(root);
    if (split) root = { keys: [split.median], children: [split.left, split.right] };
    return `Füge ${bold(key)} an der sortierten Position ein. ` + promotions.join(' ') + bTreeLevels(root);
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
    steps.push(`Nimm aus der Menge {${[...included].join(', ')}} die leichteste ausgehende Kante ${bold(a + b)} mit dem Gewicht ${w}.`);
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
    skipLevel(index), ['Kopf', ...keys.map(key => key === focus ? bold(key) : key), 'Ende'].join(' → ')
  ]);
  return table(['Ebene', 'Schlüssel der Reihe nach'], rows.reverse(), caption);
}

function skipListSearch(levels, target) {
  const steps = [];
  let current = -Infinity;
  for (let index = levels.length - 1; index >= 0; index--) {
    const level = levels[index];
    const start = current === -Infinity ? 'Kopf' : current;
    const moved = level.filter(key => key > current && key <= target);
    current = moved.at(-1) ?? current;
    const path = moved.length ? `Gehe auf ${skipLevel(index)} nach rechts ${bold([start, ...moved].join(' → '))}.`
      : `Bleibe auf ${skipLevel(index)} ${current === -Infinity ? 'am Kopf' : 'beim Schlüssel ' + current}.`;
    if (current === target) {
      steps.push(path + ` Das ist der gesuchte Schlüssel ${bold(target)}.`);
      break;
    }
    const next = level.find(key => key > current);
    const reason = next === undefined ? ' Das nächste ist das Ende.' : ` Der nächste Schlüssel ${next} ist größer als ${target}.`;
    const end = index ? ` Steige vom aktuellen Knoten nach ${skipLevel(index - 1)} hinab.` : ' Unterhalb von L₁ geht es nicht weiter. Der Schlüssel wurde nicht gefunden.';
    steps.push(path + reason + end);
  }
  return steps;
}

export const lectureLabs = {
  duplicate: {
    fields: { n: integer('Größte Zahl n', 4, 2, 24), duplicate: integer('Wiederholte Zahl', 3, 1, 24) },
    solve({ n, duplicate }) {
      if (duplicate > n) throw new RangeError('Die wiederholte Zahl muss zwischen 1 und n liegen.');
      const values = Array.from({ length: n }, (_, i) => i + 1);
      values.splice(duplicate, 0, duplicate);
      const expected = n * (n + 1) / 2;
      const actual = expected + duplicate;
      return {
        prompt: `Finde die überzählige Zahl im Array ${math('[' + values.join(', ') + ']')}.`,
        steps: [
          `Die Summe der Eingabe ist ${values.join(' + ')} = ${actual}.`,
          'Die erwartete Summe ohne den Überschuss erhältst du mit der Formel für die Summe der ersten n Zahlen.'
            + equation(fraction('n(n+1)', 2), '=', fraction([n, '·', n + 1], 2), '=', expected),
          'Ziehe die erwartete Summe ab. Die Differenz ist die wiederholte Zahl.' + equation(actual, '−', expected, '=', duplicate)
        ]
      };
    }
  },
  polynomial: {
    fields: { a: integer('Koeffizient von n²', 3, 1, 30), b: integer('Koeffizient von n', 5, 0, 30), c: integer('Konstante', 7, 0, 30) },
    solve({ a, b, c }) {
      const f = `${a}n² + ${b}n + ${c}`;
      return { prompt: `Beweise, dass ${math(f)} ∈ Θ(n²) gilt.`, steps: [
        'Für n ≥ 1 gilt n ≤ n² und 1 ≤ n².',
        `${math(`${a}n² ≤ ${f} ≤ (${a} + ${b} + ${c})n² = ${a + b + c}n²`)}.`,
        `Wähle c₁ = ${a}, c₂ = ${a + b + c} und n₀ = 1. Damit erhältst du ${bold('Θ(n²)')}.`
      ] };
    }
  },
  master: masterLab(2),
  recursionTree: masterLab(4, true),
  annihilator: {
    fields: { start: integer('T(0)', 0, -20, 20), next: integer('T(1)', 1, -20, 20), forcing: integer('Konstante k', 2, -20, 20) },
    solve({ start, next, forcing }) {
      const t2 = 4 * next - 3 * start + forcing;
      const delta1 = next - start;
      const delta2 = t2 - next;
      const C = (delta2 - delta1) / 4;
      const B = delta1 - 2 * C;
      const A = start - C;
      const t = forcing < 0 ? ' − ' + -forcing : ' + ' + forcing;
      return { prompt: `Löse T(n) = 4T(n−1) − 3T(n−2)${t} mit T(0) = ${start} und T(1) = ${next}.`, steps: [
        'Lies das homogene Polynom Q(L) = L² − 4L + 3 = (L−1)(L−3).',
        forcing ? 'Die Konstante fügt den Faktor L−1 hinzu. Die allgemeine Form ist A + Bn + C·3<sup>n</sup>.'
          : 'Die homogene Lösung hat die Form A + C·3<sup>n</sup>. Verwende in der nächsten Rechnung B = 0.',
        `T(2) = 4·(${next}) − 3·(${start})${t} = ${t2}. Aus den benachbarten Anfangsgleichungen erhältst du B + 2C = ${delta1} und B + 6C = ${delta2}.`,
        `Subtrahiere die Differenzen. 4C = ${delta2} − (${delta1}) = ${delta2 - delta1}, also C = ${number(C)}. Dann B = ${delta1} − 2·(${number(C)}) = ${number(B)} und A = ${start} − (${number(C)}) = ${number(A)}.`,
        `Die Lösung ist ${bold(`T(n) = ${number(A)} + (${number(B)})n + (${number(C)})·3<sup>n</sup>`)}.`
      ] };
    }
  },
  edit: stringLab(true),
  lcs: stringLab(false),
  huffman: huffmanLab('5, 7, 10'),
  huffmanEqual: huffmanLab('1, 1, 1, 1, 1, 1, 1, 1, 1, 1'),
  counter: {
    fields: { bits: integer('Anzahl der Bits', 3, 1, 8), times: integer('Anzahl der Inkremente', 4, 1, 20) },
    solve({ bits, times }) {
      const states = Array.from({ length: times + 1 }, (_, i) => (i % 2 ** bits).toString(2).padStart(bits, '0'));
      let total = 0;
      const steps = states.slice(1).map((current, i) => {
        const previous = states[i];
        const cost = [...current].filter((bit, j) => bit !== previous[j]).length;
        const before = [...previous].filter(bit => bit === '1').length;
        const after = [...current].filter(bit => bit === '1').length;
        total += cost;
        return `<code>${previous} → ${current}</code>. Tatsächliche Kosten c = ${bold(cost)}. Das Potential ändert sich von ${before} auf ${after}, also a = ${cost} + ${after} − ${before} = ${cost + after - before}.`;
      });
      return {
        prompt: `Erhöhe einen ${bits}-Bit-Zähler ${times}-mal ab null und zähle die Bitwechsel.`,
        steps: [...steps, `Insgesamt ${bold(total)} Wechsel. Bit i wechselt einmal pro ${notation(power(2, 'i'))} Inkremente. Addiere die ganzzahligen Anteile.`
          + equation(Array.from({ length: bits }, (_, i) => Math.floor(times / 2 ** i)).join(' + '), '=', total)]
      };
    }
  },
  hash: {
    fields: { m: integer('Anzahl der Fächer m', 7, 2, 12), keys: text('Schlüssel der Reihe nach', '10, 17, 24, 5'), search: integer('Schlüssel suchen und löschen', 17, 0, 999) },
    solve({ m, keys, search }) {
      const values = integerList(keys, { min: 1, max: 12, from: 0, to: 999 });
      if (new Set(values).size !== values.length) throw new RangeError('Gib verschiedene Schlüssel ein.');
      const buckets = Array.from({ length: m }, () => []);
      const steps = values.map(value => {
        const index = value % m;
        buckets[index].unshift(value);
        return `${value} mod ${m} = ${index}. CH-Insert fügt am Kopf ein, also lautet T[${index}] ${bold(buckets[index].join(' → '))}.`;
      });
      const bucket = search % m;
      const chain = buckets[bucket];
      const index = chain.indexOf(search);
      const read = index < 0 ? chain : chain.slice(0, index + 1);
      const remaining = chain.filter(key => key !== search);
      return {
        prompt: `Füge ${bold(values.join(', '))} für h(k) = k mod ${m} ein. Suche dann den Schlüssel ${search} und lösche ihn, falls er vorhanden ist.`,
        steps: [...steps,
          'Lies die Ketten ab und berechne den Lastfaktor.' + equation('α =', fraction('n', 'm'), '=', fraction(values.length, m)) +
            table(['Fach', 'Kette'], buckets.map((bucket, i) => [i, bucket.join(' → ') || '∅']), 'Hashtabelle'),
          `CH-Search(${search}) geht zu T[${bucket}]. ${read.length ? 'Es prüft ' + read.join(' → ') + '. ' : ''}${index < 0 ? 'Der Schlüssel wurde nicht gefunden.' : 'Der Schlüssel wurde gefunden.'}`,
          index < 0 ? 'Es gibt keinen Eintrag zum Löschen, da die Suche NULL zurückgab.'
            : `CH-Delete entfernt den gefundenen Eintrag. Das Fach T[${bucket}] enthält jetzt ${bold(remaining.join(' → ') || '∅')}.`]
      };
    }
  },
  skipList: {
    fields: {
      target: integer('Schlüssel suchen', 7, 0, 99),
      key: integer('Neuer Schlüssel', 6, 0, 99),
      promotions: integer('Erfolgreiche Beförderungen', 2, 0, 3),
      remove: integer('Schlüssel löschen', 5, 0, 99)
    },
    solve({ target, key, promotions, remove }) {
      if (skipExampleLevels[0].includes(key)) throw new RangeError('Der neue Schlüssel existiert bereits. Wähle zum Einfügen einen anderen Schlüssel.');
      const height = promotions + 1;
      const levels = Array.from({ length: Math.max(height, skipExampleLevels.length) }, (_, index) => skipExampleLevels[index] ?? []);
      const inserted = levels.map((keys, index) => index < height ? [...keys, key].sort((a, b) => a - b) : keys);
      const positions = levels.slice(0, height).map((keys, index) => {
        const previous = keys.filter(value => value < key).at(-1);
        return `in ${skipLevel(index)} nach ${previous === undefined ? 'dem Kopf' : 'Schlüssel ' + previous}`;
      });
      const duplicates = inserted.flatMap((keys, index) => keys.includes(remove) ? [skipLevel(index)] : []);
      const result = inserted.map(keys => keys.filter(value => value !== remove));
      const promotionText = ['ohne Beförderung', 'mit einer Beförderung', 'mit zwei Beförderungen', 'mit drei Beförderungen'][promotions];
      return {
        prompt: `<p>Finde ${bold(target)}. Füge dann ${bold(key)} ${promotionText} ein und lösche ${bold(remove)}, falls vorhanden.</p>`
          + skipListTable(skipExampleLevels, 'Anfängliche Skiplist'),
        steps: [
          ...skipListSearch(skipExampleLevels, target),
          `Füge ${bold(key)} ${positions.join(', ')} ein. Der erste Fehlschlag beendet das Kopieren auf die nächste Ebene.`
            + skipListTable(inserted, `Nach dem Einfügen des Schlüssels ${key}`, key),
          duplicates.length
            ? `Der Schlüssel ${bold(remove)} ist in ${duplicates.join(', ')}. Entferne ihn aus jeder dieser Listen und verbinde seine Nachbarn.`
              + skipListTable(result, `Nach dem Löschen des Schlüssels ${remove}`)
            : `Der Schlüssel ${remove} ist nicht in L₁, also gibt es auch keine Kopien darüber. Das Löschen wird nicht ausgeführt.`
        ]
      };
    }
  },
  traversal: {
    fields: { order: choice('Reihenfolge', 'PREORDER', ['PREORDER', 'INORDER', 'POSTORDER']) },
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
        prompt: `Durchlaufe den Baum mit dem Algorithmus ${bold(order)}. Die Wurzel A hat die Kinder B, C und D. B hat das Kind E.`,
        steps: [order === 'PREORDER' ? 'Besuche den Knoten beim Betreten, vor seinen Kindern.'
          : order === 'INORDER' ? 'Besuche den Knoten nach dem Durchlauf des ersten Kindes und durchlaufe dann die übrigen Kinder.'
          : 'Besuche den Knoten, nachdem du alle seine Kinder durchlaufen hast.',
        ...visited.map((node, i) => `Besuche ${bold(node)}. Die bisherige Reihenfolge ist ${math(visited.slice(0, i + 1).join(' → '))}.`)]
      };
    }
  },
  bTree: {
    fields: { order: choice('Ordnung m', '5', ['3', '5', '7', '9']), keys: text('Schlüssel der Reihe nach', '1, 12, 8, 2, 25') },
    solve({ order, keys }) {
      const values = integerList(keys, { min: 1, max: 16, from: -999, to: 999 });
      return { prompt: `Füge ${bold(values.join(', '))} in einen B-Baum der Ordnung ${order} ein.`, steps: [
        `Ein Knoten kann höchstens ${Number(order) - 1} Schlüssel enthalten. Sobald er ${order} angesammelt hat, teile ihn um den mittleren Schlüssel.`,
        ...bTreeSteps(Number(order), values)
      ] };
    }
  },
  spanning: {
    fields: { method: choice('Algorithmus', 'Kruskal', ['Kruskal', 'Prim ab D']), weights: text('Gewichte der Reihe nach AB, BC, AC, CD, AD', '1, 2, 3, 4, 7') },
    solve({ method, weights }) {
      const values = integerList(weights, { min: 5, max: 5, from: -99, to: 99 });
      const edges = spanningEdges.map(([a, b], i) => [a, b, values[i]]);
      let result;
      if (method === 'Kruskal') {
        const { sorted, chosen, explain } = kruskal(graphVertices, edges);
        result = { chosen, steps: [
          'Sortiere die Kanten aufsteigend. ' + sorted.map(edge => edgeName(edge) + ' (' + edge[2] + ')').join(', ') + '.',
          ...explain.slice(0, sorted.indexOf(chosen.at(-1)) + 1)
        ] };
      } else {
        result = primFromD(edges);
      }
      const weightsUsed = result.chosen.map(edge => edge[2]);
      return {
        prompt: `Bestimme den minimalen Spannbaum. ${math(edges.map(edge => edgeName(edge) + ' = ' + edge[2]).join(', '))}.`,
        steps: [...result.steps, `Die gewählten Kanten sind ${bold(result.chosen.map(edgeName).join(', '))}. Das Gesamtgewicht ist ${weightsUsed.join(' + ')} = ${bold(weightsUsed.reduce((sum, w) => sum + w, 0))}.`]
      };
    }
  },
  dijkstra: {
    fields: { ab: integer('Gewicht A → B', 5, 0, 99), ac: integer('Gewicht A → C', 2, 0, 99), cb: integer('Gewicht C → B', 1, 0, 99) },
    solve({ ab, ac, cb }) {
      const { dist, pred, steps } = dijkstra(['A', 'B', 'C'], [['A', 'B', ab], ['A', 'C', ac], ['C', 'B', cb]], 'A');
      return {
        prompt: `Bestimme den kürzesten Weg von A nach B. Die Gewichte sind A → B = ${ab}, A → C = ${ac} und C → B = ${cb}.`,
        steps: ['Postavi dist(A) = 0, dist(B) = dist(C) = ∞.', ...steps,
          `Verfolge die Vorgänger von B zurück zu A. Der Weg ist ${bold(pred.B === 'A' ? 'A → B' : 'A → C → B')} mit den Kosten ${bold(dist.B)}.`]
      };
    }
  },
  floyd: {
    fields: { ab: integer('Gewicht A → B', 3, -99, 99), bc: integer('Gewicht B → C', 2, -99, 99), ac: integer('Gewicht A → C', 8, -99, 99) },
    solve({ ab, bc, ac }) {
      const d = [[0, ab, ac], [Infinity, 0, bc], [Infinity, Infinity, 0]];
      const vertices = ['A', 'B', 'C'];
      const grid = () => table(['Von / Nach', ...vertices], d.map((row, i) => [vertices[i], ...row.map(displayInfinity)]), 'Distanzmatrix');
      const steps = ['Schreibe Nullen auf die Diagonale, die Gewichte der direkten Kanten und ∞ an alle übrigen Stellen.' + grid()];
      for (let k = 0; k < d.length; k++) {
        for (let i = 0; i < d.length; i++) {
          for (let j = 0; j < d.length; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        }
        steps.push(k === 1 ? `Über B erhältst du d(A,C) = min(${ac}, ${ab} + (${bc})) = ${bold(d[0][2])}.` + grid()
          : `Der Zwischenknoten ${vertices[k]} verkürzt keinen Weg.`);
      }
      return { prompt: `Berechne die Distanzen für A → B = ${ab}, B → C = ${bc}, A → C = ${ac}.`, steps };
    }
  },
  circuit: {
    fields: { x1: choice('Eingabe x₁', '0', ['0', '1']), x2: choice('Eingabe x₂', '1', ['0', '1']) },
    solve({ x1, x2 }) {
      const { y, z } = circuit(Number(x1), Number(x2));
      const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => {
        const evaluated = circuit(a, b);
        const row = [a, b, evaluated.y, evaluated.z, evaluated.z];
        return a === Number(x1) && b === Number(x2) ? row.map(bold) : row;
      });
      return {
        prompt: `Prüfe für die Schaltung y = x₁ ∧ x₂, z = ¬y, ob die Eingabe (${x1}, ${x2}) ein Erfüllbarkeitszeuge ist.`,
        steps: [
          `Das erste Gatter liefert y = ${x1} ∧ ${x2} = ${bold(y)}. Dann z = ¬${y} = ${bold(z)}.`,
          'Die SAT-Formel lautet ' + math('(y ⇔ (x₁ ∧ x₂)) ∧ (z ⇔ ¬y) ∧ z') + '. Die ersten beiden Äquivalenzen prüfen die Gatter, und das abschließende z verlangt die Ausgabe 1.',
          (z ? 'Die gegebene Eingabe ist ein Zeuge, da die Ausgabe 1 ist.' : 'Diese Eingabe liefert z = 0. Finde in der Tabelle eine Eingabe mit z = 1.') +
            table(['x₁', 'x₂', 'y', 'z', 'F'], rows, 'Die Zeile der gewählten Eingabe ist fett')
        ]
      };
    }
  }
};
