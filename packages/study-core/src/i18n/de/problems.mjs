import { seeded, pick, int, math, table, numeric, single, multi, number, shuffle } from './problem-format.mjs';
import { laterTypes } from './later-problems.mjs';
import { practiceTypes } from './practice-problems.mjs';
export { TARGET_SECONDS, shuffle, number } from './problem-format.mjs';

export const lectures = [
  ['P01', 'Asymptotische Analyse'],
  ['P02', 'Rekursion I'],
  ['P03', 'Rekursion II'],
  ['P04', 'Dynamische Programmierung'],
  ['P05', 'Greedy-Ansatz'],
  ['P06', 'Fortgeschrittene Analyse'],
  ['P07', 'Randomisierte Datenstrukturen'],
  ['P08', 'Baum I'],
  ['P09', 'Baum II'],
  ['P10', 'Graph I'],
  ['P11', 'Graph II'],
  ['P12', 'Einführung in die Berechnungskomplexitätstheorie']
];

function asymptotic(rng) {
  const k = int(rng, 2, 5);
  const m = int(rng, 2, 8);
  const nPower = 'n<sup>' + k + '</sup>';
  const log = 'log₂ n';
  const claims = [
    [log + ' ∈ ' + pick(rng, ['o', 'O', 'Ω', 'ω', 'Θ']) + '(n)', 'slow'],
    [m + nPower + ' ∈ ' + pick(rng, ['o', 'O', 'Ω', 'ω', 'Θ']) + '(' + nPower + ')', 'same'],
    ['n ∈ ' + pick(rng, ['o', 'O', 'Ω', 'ω', 'Θ']) + '(' + log + ')', 'fast'],
    ['n · ' + log + ' ∈ ' + pick(rng, ['o', 'O', 'Ω', 'ω', 'Θ']) + '(' + nPower + ')', 'product']
  ];
  const result = {
    slow: ['0', 'o, O'],
    same: [m, 'Θ, O, Ω'],
    fast: ['+∞', 'ω, Ω'],
    product: ['0', 'o, O']
  };
  const items = shuffle(claims.map(([claim, kind]) => {
    const notation = claim.split(' ∈ ')[1][0];
    const [limit, valid] = result[kind];
    return { claim, limit, valid, correct: valid.split(', ').includes(notation), kind };
  }), rng);
  const quotients = {
    slow: 'log₂ n / n = (ln n / n) / ln 2 → 0 (L’Hôpital: (1/n) / 1 → 0)',
    same: '(' + m + nPower + ') / ' + nPower + ' = ' + m,
    fast: 'n / log₂ n → +∞ weil der reziproke Quotient positiv ist und gegen null geht',
    product: '(n · log₂ n) / ' + nPower + ' = log₂ n / n<sup>' + (k - 1) + '</sup> → 0 weil er für n ≥ 2 durch log₂ n / n beschränkt ist'
  };
  return {
    prompt: 'Wähle alle wahren Aussagen aus. Prüfe jede mit dem Quotienten <span class="math">f(n) / g(n)</span> für <span class="math">n → ∞</span>. Wenn keine zutrifft, wähle „Keine der angebotenen Optionen“.',
    fields: [multi('Asymptotische Aussagen', items.map(x => [x.claim, x.correct]))],
    hints: ['Teile in jeder Aussage die linke Funktion durch das Argument der asymptotischen Notation.', 'Ein Quotient 0 ergibt o und O, ein endlicher positiver Quotient ergibt Θ, O und Ω, und ein Quotient +∞ ergibt ω und Ω.'],
    steps: items.map(x => math(x.claim) + ' — <strong>' + (x.correct ? 'wahr' : 'falsch') + '.</strong> Quotient: ' + math(quotients[x.kind]) + '. Daher gelten die Notationen ' + math(x.valid) + '.')
  };
}

function duplicate(rng) {
  const n = int(rng, 5, 12);
  const x = int(rng, 1, n);
  const total = n * (n + 1) / 2;
  const list = shuffle([...Array.from({ length: n }, (_, i) => i + 1), x], rng);
  return {
    variantKey: [n, x],
    prompt: 'Das Array enthält jede Zahl von 1 bis ' + n + ' einmal und eine Zahl zweimal. Finde die redundante Zahl durch Summieren in einem Durchlauf und bestimme den zusätzlichen Speicherplatz des Algorithmus.',
    given: math('A = [' + list.join(', ') + ']'),
    fields: [numeric('Redundante Zahl', x), single('Zusätzlicher Speicher', 'Θ(1)', ['Θ(log n)', 'Θ(n)', 'Θ(n²)'], rng)],
    hints: ['Addiere alle Werte im Array, ohne ein neues Array anzulegen.', 'Ziehe von der Summe die erwartete Summe 1 + 2 + ⋯ + n = n(n + 1)/2 ab.'],
    steps: ['Ein Durchlauf liefert die Summe des Arrays: ' + math(list.join(' + ') + ' = ' + (total + x)) + '.',
      'Ohne das Duplikat beträgt die Summe ' + math(n + ' · ' + (n + 1) + ' / 2 = ' + total) + '.',
      'Die redundante Zahl ist ' + math((total + x) + ' − ' + total + ' = ' + x) + '. Wir speichern eine konstante Anzahl von Variablen, daher beträgt der zusätzliche Speicher Θ(1).']
  };
}

function master(rng) {
  const [a, b, d, term, answer, options] = pick(rng, [
    [3, 2, 2, 'n²', 'Θ(n²)', ['Θ(n log₂ n)', 'Θ(n² log₂ n)', 'Θ(n<sup>log₂ 3</sup>)']],
    [4, 2, 1, 'n', 'Θ(n²)', ['Θ(n)', 'Θ(n log₂ n)', 'Θ(n² log₂ n)']],
    [2, 2, 1, 'n', 'Θ(n log₂ n)', ['Θ(n)', 'Θ(log₂ n)', 'Θ(n²)']],
    [4, 2, 2, 'n²', 'Θ(n² log₂ n)', ['Θ(n)', 'Θ(n²)', 'Θ(n log₂ n)']],
    [2, 4, 1, 'n', 'Θ(n)', ['Θ(√n)', 'Θ(n log₂ n)', 'Θ(n²)']],
    [3, 2, 1, 'n', 'Θ(n<sup>log₂ 3</sup>)', ['Θ(n)', 'Θ(n log₂ n)', 'Θ(n²)']],
    [9, 3, 1, 'n', 'Θ(n²)', ['Θ(n)', 'Θ(n log₃ n)', 'Θ(n² log₃ n)']]
  ]);
  const k = int(rng, 1, 6);
  const ratio = a / b ** d;
  const f = k + term;
  const form = ratio < 1 ? 'R ≤ K < 1, mit K = R. Wende Θ(f(n)) an.'
    : ratio > 1 ? 'R ≥ K > 1, mit K = R. Wende Θ(n<sup>log<sub>b</sub> a</sup>) an.'
    : 'R = 1 genau. Wende Θ(f(n) · log<sub>b</sub> n) an.';
  return {
    prompt: 'Bestimme die scharfe asymptotische Schranke mit dem Master-Theorem. Nimm an, dass n eine Potenz von ' + b + ' ist und T(1) = 1 gilt.',
    given: math('T(n) = ' + a + 'T(n/' + b + ') + ' + f),
    fields: [numeric('Quotient a · f(n/b) / f(n)', ratio, true), single('Scharfe Schranke für T(n)', answer, options, rng)],
    hints: ['Lies a, b und f(n) aus der Rekurrenz ab.', 'Vergleiche a · f(n/b) mit f(n). Im mittleren Fall muss exakte Gleichheit gelten.'],
    steps: ['Lies ab: ' + math('a = ' + a + ', b = ' + b + ', f(n) = ' + f) + '.',
      'Eine Ebene ergibt ' + math('a · f(n/b) = ' + a + ' · ' + k + ' · (n/' + b + ')' + (d === 2 ? '²' : '')) + '. Division durch ' + math(f) + ' ergibt ' + math('R = ' + a + '/' + (b ** d) + ' = ' + number(ratio)) + '.',
      form + ' Einsetzen ergibt <strong>' + answer + '</strong>.']
  };
}

function tree(rng) {
  const [a, b] = pick(rng, [[2, 2], [3, 2], [2, 3], [2, 4], [4, 2], [3, 3]]);
  const levels = int(rng, 2, 4);
  const n = b ** levels;
  const leafCount = a ** levels;
  const levelCosts = Array.from({ length: levels }, (_, i) => a ** i * n / b ** i);
  const sum = levelCosts.reduce((x, y) => x + y, leafCount);
  return {
    prompt: 'Berechne mit dem Rekursionsbaum die Anzahl der Blätter und den genauen Wert von T(' + n + ').',
    given: math('T(n) = ' + a + 'T(n/' + b + ') + n, &nbsp; T(1) = 1'),
    fields: [numeric('Anzahl der Blätter', leafCount), numeric('T(' + n + ')', sum)],
    hints: ['Auf Ebene i gibt es a<sup>i</sup> Knoten der Größe n/b<sup>i</sup>.', 'Die Blätter liegen auf der ersten Ebene, auf der die Teilproblemgröße 1 beträgt. Ihre Kosten betragen 1 pro Blatt.'],
    steps: ['Die Teilproblemgröße ist ' + math(n + '/' + b + '<sup>i</sup>') + '. Aus ' + math(n + '/' + b + '<sup>i</sup> = 1') + ' folgt i = ' + levels + '.',
      'Die Anzahl der Blätter ist ' + math(a + '<sup>' + levels + '</sup> = ' + leafCount) + '.',
      'Auf jeder inneren Ebene betragen die Kosten ' + math(a + '<sup>i</sup> · (' + n + '/' + b + '<sup>i</sup>)') + '. Der Reihe nach erhältst du ' + levelCosts.join(', ') + '.',
      'Addiere die inneren Ebenen und die Blätter: ' + math('T(' + n + ') = ' + [...levelCosts, leafCount].join(' + ') + ' = ' + sum) + '.']
  };
}

function annihilator(rng) {
  const r = int(rng, 2, 5);
  const k = int(rng, 1, 3);
  const a = int(rng, 2, 5);
  const b = (r - 1) * k;
  const t1 = a * (r - 1) - k;
  const t2 = (r + 1) * t1 + b;
  return {
    prompt: 'Bestimme aus dem Pseudocode die geschlossene Form mit der Annihilator-Methode. Berechne die Konstanten in der Form ' + math('T(n) = c₁·' + r + '<sup>n</sup> + c₂ + c₃·n') + '.',
    given: '<pre>F(n)\n  falls n = 0: Rückgabe 0\n  falls n = 1: Rückgabe ' + t1 + '\n  Rückgabe ' + (r + 1) + '·F(n−1) − ' + r + '·F(n−2) + ' + b + '</pre>',
    fields: [numeric('c₁', a), numeric('c₂', -a), numeric('c₃', -k)],
    hints: ['Schreibe aus dem homogenen Teil den Operator L² − (r + 1)L + r auf, wobei r = ' + r + '.', 'Der konstante Term wird durch L − 1 annihiliert. Für drei Konstanten berechne auch T(2) aus dem Pseudocode.'],
    steps: ['Der Pseudocode ergibt ' + math('T(n) = ' + (r + 1) + 'T(n−1) − ' + r + 'T(n−2) + ' + b) + '. Der homogene Operator ist ' + math('L² − ' + (r + 1) + 'L + ' + r + ' = (L−' + r + ')(L−1)') + '.',
      'Der konstante Term ' + b + ' wird durch L−1 annihiliert. Das Produkt ist ' + math('(L−' + r + ')(L−1)²') + ', daher lautet die Form ' + math('c₁·' + r + '<sup>n</sup> + c₂ + c₃·n') + '.',
      'Aus T(0) = 0 folgt c₂ = −c₁. Aus T(1) = ' + t1 + ' erhältst du ' + math((r - 1) + 'c₁ + c₃ = ' + t1) + '.',
      'Aus der Rekurrenz ergibt sich ' + math('T(2) = ' + (r + 1) + '·' + t1 + ' − ' + r + '·0 + ' + b + ' = ' + t2) + ', daher gilt ' + math((r ** 2 - 1) + 'c₁ + 2c₃ = ' + t2) + '.',
      'Ziehe die doppelte Gleichung für T(1) ab: ' + math((r - 1) ** 2 + 'c₁ = ' + (t2 - 2 * t1)) + '. Daher sind ' + math('c₁ = ' + a + ', c₂ = −' + a + ', c₃ = −' + k) + ', also ' + math('T(n) = ' + a + '·' + r + '<sup>n</sup> − ' + a + ' − ' + k + 'n') + '.']
  };
}

function substitution(rng) {
  const b = int(rng, 2, 5);
  const k = int(rng, 2, 7);
  const v = int(rng, 1, 6);
  return {
    prompt: 'Löse die Rekurrenz durch Variablentransformation und Annihilator. Bestimme für n = ' + b + '<sup>i</sup> die Werte A und B in der Form ' + math('T(n) = (A · log<sub>' + b + '</sub> n + B) · n') + '.',
    given: math('T(n) = ' + b + 'T(n/' + b + ') + ' + k + 'n, &nbsp; T(1) = ' + v),
    fields: [numeric('A', k), numeric('B', v)],
    hints: ['Führe n = ' + b + '<sup>i</sup> und t(i) = T(' + b + '<sup>i</sup>) ein.', 'Der homogene Teil und der Term ' + k + '·' + b + '<sup>i</sup> haben denselben Faktor L−' + b + '.'],
    steps: ['Aus ' + math('n = ' + b + '<sup>i</sup>') + ' folgt ' + math('n/' + b + ' = ' + b + '<sup>i−1</sup>') + ', also ' + math('t(i) = ' + b + 't(i−1) + ' + k + '·' + b + '<sup>i</sup>') + '.',
      'Beide Faktoren sind L−' + b + ', daher erhältst du aus ' + math('(L−' + b + ')²') + ' ' + math('t(i) = (Ai + B) · ' + b + '<sup>i</sup>') + '.',
      'Aus ' + math('t(0) = T(1) = ' + v) + ' erhältst du B = ' + v + '. Die Rekurrenz ergibt ' + math('t(1) = ' + b + '·' + v + ' + ' + k + '·' + b + ' = ' + b * (v + k)) + '. Teile die Gleichung ' + math(b + '(A + ' + v + ') = ' + b * (v + k)) + ' durch ' + b + ', also A = ' + k + '.',
      'Setze ' + math('i = log<sub>' + b + '</sub> n') + ' und ' + math(b + '<sup>i</sup> = n') + ' ein: ' + math('T(n) = (' + k + ' · log<sub>' + b + '</sub> n + ' + v + ') · n') + '.']
  };
}

export function prefixTable(A, B, edit) {
  const d = Array.from({ length: A.length + 1 }, (_, i) =>
    Array.from({ length: B.length + 1 }, (_, j) => edit && (!i || !j) ? i + j : 0));
  for (let i = 1; i <= A.length; i++) {
    for (let j = 1; j <= B.length; j++) {
      const same = A[i - 1] === B[j - 1];
      d[i][j] = edit
        ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + Number(!same))
        : same ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
    }
  }
  return d;
}

export function prefixTrace(A, B, d, edit) {
  let i = A.length, j = B.length;
  const top = [], bottom = [], path = ['(' + i + ',' + j + ')'];
  while (edit ? i || j : i && j) {
    const same = A[i - 1] === B[j - 1];
    if (i && j && (edit ? d[i][j] === d[i - 1][j - 1] + Number(!same) : same)) {
      top.push(A[--i]);
      bottom.push(B[--j]);
    } else if (i && (edit ? d[i][j] === d[i - 1][j] + 1 : d[i - 1][j] >= d[i][j - 1])) {
      if (edit) {
        top.push(A[i - 1]);
        bottom.push('–');
      }
      i--;
    } else {
      if (edit) {
        top.push('–');
        bottom.push(B[j - 1]);
      }
      j--;
    }
    path.push('(' + i + ',' + j + ')');
  }
  return { top: top.reverse().join(''), bottom: bottom.reverse().join(''), path };
}

function prefixProblem(rng, edit) {
  const [a, b] = pick(rng, edit
    ? [['ABCD', 'BCDA'], ['ABBA', 'BABAA'], ['CACB', 'ACBC'], ['ABABC', 'BABCA'], ['ABBAC', 'ACBBA'], ['CABBC', 'ABCAB'], ['ABC', 'BCA']]
    : [['ABAC', 'BACB'], ['ABCD', 'ACBD'], ['ABCB', 'BACB'], ['ABCBA', 'BACBA'], ['ACBA', 'CABA'], ['CABB', 'ABBC']]);
  const alphabet = shuffle(pick(rng, [['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['P', 'Q', 'R', 'S']]), rng);
  const replace = string => string.replace(/[ABCD]/g, c => alphabet[c.charCodeAt(0) - 65]);
  const A = replace(a), B = replace(b);
  const d = prefixTable(A, B, edit);
  const t = prefixTrace(A, B, d, edit);
  const m = A.length, n = B.length;
  const distance = d[m][n];
  const name = edit ? 'E' : 'c';
  const grid = table([name + '(i,j)', '∅', ...B], d.map((row, i) => [i ? A[i - 1] : '∅', ...row]), 'Präfixtabelle · Zeilen für ' + (edit ? 'A' : 'X') + ', Spalten für ' + (edit ? 'B' : 'Y'));
  const baseCell = Number(A[0] !== B[0]);
  const sample = edit ? 'E(1,1) = min(2, 2, ' + baseCell + ') = ' + d[1][1]
    : 'c(1,1) = ' + (baseCell ? 'max(0, 0)' : 'c(0,0) + 1') + ' = ' + d[1][1];
  return edit ? {
    variantKey: [a, b],
    prompt: 'Berechne die Editierdistanz und die Länge eines optimalen Alignments. Ersetzen, Löschen und Einfügen kosten 1, eine Übereinstimmung kostet 0. Bevorzuge bei der Rekonstruktion die Diagonale, dann oben, dann links. Bestimme außerdem die Zeitkomplexität des Algorithmus für Strings der Längen m und n.',
    given: math('A = ' + A + ', &nbsp; B = ' + B),
    fields: [numeric('Editierdistanz E(m,n)', distance), numeric('Länge des Alignments (Spalten)', t.top.length), single('Zeitkomplexität', 'Θ(mn)', ['Θ(m+n)', 'Θ(min(m,n))', 'Θ(m log₂ n)'], rng)],
    hints: ['Trage für leere Präfixe E(i,0) = i und E(0,j) = j ein.', 'Vergleiche in jeder Zelle den Weg von oben, von links und diagonal. Beim Zurückverfolgen fügt jeder Schritt eine Spalte hinzu, auch wenn die Zeichen übereinstimmen.'],
    steps: ['Setze die Ränder ' + math('E(i,0) = i, E(0,j) = j') + '. Sind die Zeichen verschieden, ist I = 1. Sonst ist I = 0.',
      'Fülle die Tabelle der Reihe nach mit der Formel ' + math('E(i,j) = min{E(i−1,j)+1, E(i,j−1)+1, E(i−1,j−1)+I}') + '. Beispiel: ' + math(sample) + '.' + grid,
      'Die Distanz beträgt ' + math('E(' + m + ',' + n + ') = ' + distance) + '. Folge von der letzten Zelle aus in der gewählten Reihenfolge ' + math(t.path.join(' → ')) + '.',
      'Kehre die gesammelten Spalten um. Du erhältst <code>' + t.top + ' / ' + t.bottom + '</code>. Die Anzahl der Spalten beträgt <strong>' + t.top.length + '</strong>.',
      'Für m·n innere Zellen berechnen wir pro Zelle drei Kandidaten. Daher beträgt die Zeit <strong>Θ(mn)</strong>.']
  } : {
    variantKey: [a, b],
    prompt: 'Bestimme mit dynamischer Programmierung die Länge der längsten gemeinsamen Teilfolge (LGT) und die Zeitkomplexität des tabellenbasierten Algorithmus für Strings der Längen m und n.',
    given: math('X = ' + A + ', &nbsp; Y = ' + B),
    fields: [numeric('Länge der LGT, c(m,n)', distance), single('Zeitkomplexität', 'Θ(mn)', ['Θ(m+n)', 'Θ(min(m,n))', 'Θ(m log₂ n)'], rng)],
    hints: ['Der Wert c(i,j) bezieht sich auf Präfixe der Längen i und j. Die Ränder sind 0.', 'Bei gleichen Zeichen erhöhe den diagonalen Wert um 1. Sonst nimm den größeren von oberem und linkem Nachbarn.'],
    steps: ['Schreibe Nullen in die erste Zeile und Spalte. Für gleiche Zeichen verwende ' + math('c(i−1,j−1) + 1') + ', für verschiedene ' + math('max{c(i−1,j), c(i,j−1)}') + '.',
      'Beispielrechnung: ' + math(sample) + '.' + grid,
      'Lies aus der letzten Zelle ab: ' + math('c(' + m + ',' + n + ') = ' + distance) + '. Eine Beispiel-LGT ist <code>' + t.top + '</code>.',
      'Du füllst m·n innere Zellen, jede in konstanter Zeit. Daher beträgt die Zeit <strong>Θ(mn)</strong>.']
  };
}

export function huffmanMerges(weights) {
  const queue = [...weights].sort((a, b) => a - b);
  const merges = [];
  while (queue.length > 1) {
    const a = queue.shift(), b = queue.shift();
    merges.push([a, b, a + b]);
    queue.push(a + b);
    queue.sort((x, y) => x - y);
  }
  return merges;
}

function huffman(rng) {
  const equal = rng() < 0.5;
  const n = equal ? pick(rng, [6, 7, 9, 10, 11, 12]) : int(rng, 4, 6);
  const start = int(rng, 48, 52);
  const multiplier = int(rng, 1, 4);
  const weights = Array.from({ length: n }, () => equal ? multiplier : int(rng, 2, 20));
  const merges = huffmanMerges(weights);
  const cost = merges.reduce((sum, [, , w]) => sum + w, 0);
  const size = weights.reduce((sum, w) => sum + w * 8, 0);
  const percent = cost * 100 / size;
  const shrink = equal && rng() < 0.45;
  return {
    variantKey: equal ? [n, shrink, multiplier] : weights,
    prompt: equal
      ? 'Die Datei verwendet Zeichen mit ASCII-Codes von ' + start + ' do ' + (start + n - 1) + ' einschließlich. Jedes hat dieselbe Häufigkeit (' + multiplier + ' pro Zeichen) und belegt ursprünglich 8 Bit. ' + (shrink ? 'Um wie viel Prozent verringert sich die Größe des Inhalts' : 'Wie viel Prozent der ursprünglichen Größe belegt der Inhalt') + ' nach der Huffman-Codierung? Ignoriere die Speicherung des Baums und das Auffüllen auf ein volles Byte.'
      : 'Berechne aus den gegebenen Häufigkeiten, wie viele Bit der mit dem Huffman-Code codierte Inhalt belegt. Ursprünglich belegt jedes Zeichen 8 Bit. Bestimme außerdem den Prozentsatz der ursprünglichen Größe. Ignoriere die Speicherung des Baums und das Auffüllen auf ein volles Byte.',
    given: equal ? '' : table(['Zeichen', ...weights.map((_, i) => String.fromCharCode(65 + i))], [['fᵢ', ...weights]], 'Zeichenhäufigkeiten'),
    fields: equal ? [numeric(shrink ? 'Verringerung (%)' : 'Anteil der ursprünglichen Größe (%)', shrink ? 100 - percent : percent, true)]
      : [numeric('Komprimierter Inhalt (Bit)', cost), numeric('Anteil der ursprünglichen Größe (%)', percent, true)],
    hints: ['Nimm in jedem Schritt die zwei kleinsten Gewichte und lege ihre Summe zurück in die Prioritätswarteschlange.', 'C = Σ fᵢδᵢ. Dasselbe C erhältst du, indem du alle Verschmelzungsgewichte addierst. Teile für den Prozentsatz durch die ursprüngliche Bitanzahl.'],
    steps: [(equal ? 'Die Anzahl der verschiedenen Zeichen ist ' + math((start + n - 1) + ' − ' + start + ' + 1 = ' + n) + '. ' : '') + 'Die Anfangsgewichte sind ' + weights.join(', ') + '.',
      'Verschmelze die zwei kleinsten und lege die Summe zurück. Verschmelzungen der Reihe nach: ' + merges.map(([a, b, w]) => math(a + ' + ' + b + ' = ' + w)).join('; ') + '.',
      'Die Summe der Verschmelzungsgewichte ergibt ' + math('C = ' + merges.map(([, , w]) => w).join(' + ') + ' = ' + cost) + ' Bit. Ursprünglich sind es ' + math((size / 8) + ' · 8 = ' + size) + ' Bit.',
      'Der Anteil beträgt ' + math(cost + ' / ' + size + ' · 100% ≈ ' + number(percent) + '%') + '.' + (shrink ? ' Die Verringerung beträgt <strong>' + number(100 - percent) + '%</strong>, weil wir diesen Anteil von 100% abziehen.' : '')]
  };
}

function activities(rng) {
  const ids = shuffle(['A', 'B', 'C', 'D', 'E', 'F'], rng);
  const shift = int(rng, 0, 5);
  const [short, gap, long] = [int(rng, 2, 4), int(rng, 0, 2), int(rng, 3, 6)];
  const split = shift + short + gap;
  const finish = split + long;
  const ts = [
    ['A', shift, shift + short],
    ['B', shift + 1, split + 1],
    ['C', split, finish],
    ['D', split + 1, finish + 2],
    ['E', finish, finish + 3],
    ['F', shift, finish + 1]
  ].map(([, start, end], i) => [ids[i], start, end]);
  const ordered = [...ts].sort((a, b) => a[2] - b[2]);
  const selected = [];
  let last = -Infinity;
  const steps = ordered.map(([id, start, end]) => {
    if (start < last) return id + ': ' + math(start + ' &lt; ' + last) + ', überspringen.';
    const why = last === -Infinity ? 'endet am frühesten' : math(start + ' ≥ ' + last);
    selected.push(id);
    last = end;
    return id + ': ' + why + ', auswählen (f = ' + end + ').';
  });
  return {
    variantKey: [short, gap, long, ...ids],
    prompt: 'Wähle die größtmögliche Anzahl kompatibler Aktivitäten. Ein Beginn genau zum Ende der vorherigen Aktivität ist erlaubt.',
    given: table(['Aktivität', 'sᵢ', 'fᵢ'], shuffle(ts, rng), 'Start- und Endzeiten'),
    fields: [numeric('Größte Anzahl von Aktivitäten', selected.length), multi('Aktivitäten im Plan, der durch Wahl nach frühestem Ende entsteht', [...ids].sort().map(id => [id, selected.includes(id)]))],
    hints: ['Sortiere die Aktivitäten zuerst nach aufsteigendem fᵢ.', 'Endet die zuletzt gewählte Aktivität bei f, nimm die nächste an, wenn sᵢ ≥ f gilt.'],
    steps: ['Reihenfolge nach Endzeit: ' + ordered.map(([id, , end]) => id + ' (' + end + ')').join(', ') + '.', ...steps,
      'Der Plan ist <strong>' + selected.join(', ') + '</strong>. Das früheste Ende lässt den meisten Platz für die folgenden Aktivitäten, daher wird mit dieser Wahl die größte Anzahl erreicht.']
  };
}

function dynamicTable(rng) {
  const n = int(rng, 5, 20);
  const copies = [];
  for (let size = 1; size < n; size *= 2) copies.push(size);
  const sum = copies.reduce((a, b) => a + b, 0);
  return {
    prompt: 'Füge ' + n + ' Elemente in eine anfangs leere dynamische Tabelle ein. Das erste Einfügen reserviert einen Platz, und eine volle Tabelle verdoppelt T.size vor dem Einfügen. Ein Schreib- oder Kopiervorgang kostet 1. Bestimme mit der Aggregatmethode die tatsächlichen Kosten dieser Einfügungen und die scharfe Schranke für eine Folge von n Einfügungen.',
    given: math('T.num = 0, &nbsp; T.size = 0'),
    fields: [numeric('Gesamte tatsächliche Kosten für ' + n + ' Einfügungen', n + sum), single('Scharfe Schranke für alle n Einfügungen', 'Θ(n)', ['Θ(1)', 'Θ(n log₂ n)', 'Θ(n²)'], rng)],
    hints: ['Jedes INSERT zahlt immer 1 für das neue Element.', 'Kopiert wird nur, wenn vor dem Einfügen T.num = T.size gilt. Es werden die Kapazitäten 1, 2, 4, … kopiert, die echt kleiner als die Anzahl der Operationen sind.'],
    steps: ['Das Schreiben der neuen Elemente kostet ' + n + '.',
      'Kopiert wird bei den Einfügungen ' + copies.map(x => x + 1).join(', ') + ' und kostet der Reihe nach ' + copies.join(', ') + '.',
      'Die Summe der Kopierkosten ist ' + math(copies.join(' + ') + ' = ' + sum) + '. Insgesamt sind es ' + math(n + ' + ' + sum + ' = ' + (n + sum)) + '.',
      'Bei n Einfügungen ist die geometrische Summe des Kopierens kleiner als 2n. Die Gesamtkosten sind mindestens n und kleiner als 3n, also <strong>Θ(n)</strong>. Pro Einfügung ist das amortisiert Θ(1).']
  };
}

function stack(rng) {
  const s = int(rng, 1, 7);
  const k = int(rng, 1, 10);
  const removed = Math.min(s, k);
  return {
    prompt: 'Der Stapel hat ' + s + ' Elemente. Wir führen MULTIPOP(S, ' + k + ') aus, das höchstens ' + k + ' Elemente entfernt. Jedes Entfernen kostet 1. Bestimme die tatsächlichen und die amortisierten Kosten der Operation mit der Potenzialmethode.',
    given: math('Φ(S) = |S|'),
    fields: [numeric('Tatsächliche Kosten cᵢ', removed), numeric('Amortisierte Kosten aᵢ', 0)],
    hints: ['MULTIPOP entfernt min(k, |S|) Elemente.', 'Die amortisierten Kosten betragen aᵢ = cᵢ + Φᵢ − Φᵢ₋₁.'],
    steps: ['' + math('min(' + k + ', ' + s + ') = ' + removed) + ' Elemente werden entfernt, also cᵢ = ' + removed + '.',
      'Das Potenzial davor ist ' + s + ', danach ' + math(s + ' − ' + removed + ' = ' + (s - removed)) + '. Die Änderung beträgt ' + math((s - removed) + ' − ' + s + ' = −' + removed) + '.',
      'Setze in die Formel ein: ' + math('aᵢ = cᵢ + Φᵢ − Φᵢ₋₁ = ' + removed + ' + (' + (s - removed) + ' − ' + s + ') = 0') + '.']
  };
}

export const types = [
  ['asymptotic', 'P01', 'Asymptotische Aussagen', '§ P01.1–2', asymptotic],
  ['duplicate', 'P01', 'Redundante Zahl', '§ P01.4', duplicate],
  ['master', 'P02', 'Master-Theorem', '§ P02.3', master],
  ['tree', 'P02', 'Rekursionsbaum', '§ P02.2', tree],
  ['annihilator', 'P03', 'Annihilator-Methode', '§ P03.1–2', annihilator],
  ['substitution', 'P03', 'Variablentransformation', '§ P03.4', substitution],
  ['alignment', 'P04', 'String-Alignment', '§ P04.2', rng => prefixProblem(rng, true)],
  ['lcs', 'P04', 'Längste gemeinsame Teilfolge', '§ P04.3', rng => prefixProblem(rng, false)],
  ['huffman', 'P05', 'Huffman-Code', '§ P05.2', huffman],
  ['activities', 'P05', 'Aktivitätenauswahl', '§ P05.1', activities],
  ['dynamic-table', 'P06', 'Dynamische Tabelle', '§ P06.5', dynamicTable],
  ['stack', 'P06', 'Stapelpotenzial', '§ P06.3', stack],
  ...laterTypes,
  ...practiceTypes
].map(([id, lecture, title, reference, generate]) => ({ id, lecture, title, reference, generate }));

export function makeProblem({ id, seed }) {
  const type = types.find(item => item.id === id);
  return { ...type, ...type.generate(seeded(seed)) };
}

export function parseNumber(raw) {
  if (typeof raw !== 'string') return NaN;
  const input = raw.trim().replace(/−/g, '-').replace(',', '.');
  if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input)) return Number(input);
  const fraction = input.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  return fraction && Number(fraction[2]) !== 0 ? Number(fraction[1]) / Number(fraction[2]) : NaN;
}

export function pointsForMarks(marks, maxPoints) {
  return Math.round(100 * maxPoints * marks.reduce((a, b) => a + b, 0) / marks.length) / 100;
}

export function grade(problem, answers, skipped = false) {
  const marks = problem.fields.map((field, i) => {
    if (skipped) return 0;
    const answer = answers[i];
    if (field.type === 'number') {
      const tolerance = field.decimals ? 0.005000001 : 0;
      return Number(Math.abs(parseNumber(answer) - field.answer) <= tolerance);
    }
    if (field.type === 'single') return Number(answer === field.options.indexOf(field.answer));
    if (answer === null) return 0;
    const selected = new Set(answer);
    const correct = new Set(field.answer);
    return field.options.filter((choice, index) => selected.has(index) === correct.has(choice)).length / field.options.length;
  });
  return { marks, points: pointsForMarks(marks, problem.maxPoints ?? 2) };
}
