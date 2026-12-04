import { int, numeric, number, pick, single, table } from './problem-format.mjs';
import { equation, fraction, notation, power, subscript, sum } from './math-html.mjs';
import { pathsToNull, redBlackTrace } from './red-black-tree.mjs';

function boundingPolynomial(rng) {
  const [a, b, c] = [int(rng, 2, 8), int(rng, 1, 8), int(rng, 1, 5)];
  const upper = a + b + c;
  const squared = power('n', 2);
  return {
    prompt: 'Finde für n ≥ 1 das größte c₁ und das kleinste c₂, die im Beweis von Θ(n²) gelten.',
    given: equation(subscript('c', 1), squared, '≤ f(n) = ' + a, squared, ' + ' + b + 'n + ' + c, ' ≤ ', subscript('c', 2), squared),
    fields: [numeric('Größtes c₁', a), numeric('Kleinstes c₂', upper)],
    hints: ['Teile die gesamte Ungleichung durch n².', 'Setze für die kleinste obere Schranke n = 1 ein. Betrachte für die größte untere Schranke n → ∞.'],
    steps: [
      'Teile den Ausdruck durch n².' + equation(fraction('f(n)', squared), '= ' + a + ' +', fraction(b, 'n'), '+', fraction(c, squared)),
      'Beide Brüche sind positiv und gehen gegen null. Der Quotient liegt über ' + a + ' und kann sich beliebig nahe annähern. Daher ist c₁ = ' + a + '.',
      'Der Quotient ist am größten, wenn n = 1. Du erhältst c₂ = ' + a + ' + ' + b + ' + ' + c + ' = ' + upper + '.'
    ]
  };
}

function exactRecurrence(rng) {
  const base = int(rng, 1, 6), work = int(rng, 2, 7), depth = int(rng, 2, 5);
  const n = 2 ** depth;
  const total = n * base + (n - 1) * work;
  return {
    prompt: 'Berechne die Gesamtkosten T(' + n + ') und den Beitrag der Basisfälle. Nimm an, dass n eine Potenz von 2 ist.',
    given: equation('T(1) = ' + base + ', T(n) = 2T(', fraction('n', 2), ') + ' + work),
    fields: [numeric('Gesamtkosten T(' + n + ')', total), numeric('Basiskosten aller Blätter', n * base)],
    hints: ['Die Blätter liegen in der Tiefe log₂ n.', 'Ein vollständiger Binärbaum mit n Blättern hat n−1 innere Knoten.'],
    steps: [
      'In der Tiefe ' + depth + ' ist das Argument 1. Es gibt ' + n + ' Blätter, jedes mit Kosten ' + base + '.',
      'Es gibt ' + (n - 1) + ' innere Knoten. Jeder trägt ' + work + ' bei.',
      equation(n + '·' + base + ' + ' + (n - 1) + '·' + work + ' = ' + n * base + ' + ' + (n - 1) * work + ' = ' + total)
    ]
  };
}

function recurrenceSum(rng) {
  const baseIndex = int(rng, 1, 3), start = int(rng, 1, 9);
  const multiplier = int(rng, 2, 5), last = baseIndex + int(rng, 3, 10);
  const count = last - baseIndex;
  const terms = count * (baseIndex + 1 + last) / 2;
  const answer = start + multiplier * terms;
  return {
    prompt: 'Entwickle die Rekurrenz zu einer Summe und berechne T(' + last + '). Bestimme den ersten Index der Summe.',
    given: equation('T(' + baseIndex + ') = ' + start + ', T(n) = T(n−1) + ' + multiplier + 'n, n > ' + baseIndex),
    fields: [numeric('Untere Grenze der Summe', baseIndex + 1), numeric('T(' + last + ')', answer)],
    hints: ['Den Basiswert lässt du außerhalb der Summe.', 'Multipliziere bei einer arithmetischen Folge die Anzahl der Glieder mit dem Mittel aus erstem und letztem.'],
    steps: [
      'Der letzte rekursive Aufruf mit Zusatzterm hat das Argument ' + (baseIndex + 1) + '. Danach bleibt der gegebene Basisfall übrig.',
      equation('T(' + last + ') = ' + start + ' + ' + multiplier + '·', sum('j=' + (baseIndex + 1), last), 'j'),
      equation('T(' + last + ') = ' + start + ' + ' + multiplier + '·', fraction(count + '·(' + (baseIndex + 1) + ' + ' + last + ')', 2), '= ' + answer)
    ]
  };
}

function matrixChain(rng) {
  const sizes = [int(rng, 2, 4), int(rng, 8, 14), int(rng, 2, 6), int(rng, 8, 12)];
  if (rng() < 0.5) sizes.reverse();
  const [a, b, c, d] = sizes;
  const left = a * b * c + a * c * d, right = b * c * d + a * b * d;
  const choices = ['(A₁A₂)A₃', 'A₁(A₂A₃)'];
  return {
    prompt: 'Wähle die optimale Klammerung und berechne ihre Anzahl skalarer Multiplikationen.',
    given: table(['Matrix', 'Dimensionen'], sizes.slice(0, -1).map((value, i) => ['A' + (i + 1), value + ' × ' + sizes[i + 1]]), 'Matrixkette'),
    fields: [single('Optimale Klammerung', choices[Number(right < left)], [choices[Number(left < right)]], rng), numeric('Kleinste Anzahl an Multiplikationen', Math.min(left, right))],
    hints: ['Die Multiplikation von p × q mit q × r ergibt p × r zum Preis p·q·r.', 'Berechne die Kosten für beide Klammerpositionen.'],
    steps: [
      'Wenn du zuerst A₁A₂ multiplizierst, erhältst du eine Matrix der Dimensionen ' + a + ' × ' + c + '.' + equation(a + '·' + b + '·' + c + ' + ' + a + '·' + c + '·' + d + ' = ' + left),
      'Wenn du zuerst A₂A₃ multiplizierst, erhältst du eine Matrix der Dimensionen ' + b + ' × ' + d + '.' + equation(b + '·' + c + '·' + d + ' + ' + a + '·' + b + '·' + d + ' = ' + right),
      'Beide Wege ergeben dieselbe Matrix. Nimm die kleineren Kosten, ' + Math.min(left, right) + '.'
    ]
  };
}

function fractionalKnapsack(rng) {
  const [w1, w2, w3] = [int(rng, 2, 7), int(rng, 4, 9), int(rng, 3, 8)];
  const leftover = int(rng, 1, w2 - 1);
  const best = int(rng, 7, 10), middle = int(rng, 4, 6), low = int(rng, 1, 3);
  const value = w1 * best + leftover * middle;
  return {
    prompt: 'Der Rucksack hat die Kapazität ' + (w1 + leftover) + '. Du darfst Gegenstände teilen. Bestimme den größten Wert und den Anteil von Gegenstand C, den du nimmst.',
    given: table(['Gegenstand', 'Gewicht', 'Wert'], [['A', w3, w3 * low], ['B', w1, w1 * best], ['C', w2, w2 * middle]], 'Verfügbare Gegenstände'),
    fields: [numeric('Größter Wert', value), numeric('Anteil von Gegenstand C, von 0 bis 1', leftover / w2, true)],
    hints: ['Sortiere die Gegenstände nach Wert pro Gewichtseinheit.', 'Wenn du bei C ankommst, nimm nur das Gewicht, das noch passt.'],
    steps: [
      'Berechne die Verhältnisse und ordne B, C, A.' + equation(fraction(w1 * best, w1), '= ' + best + ', ', fraction(w2 * middle, w2), '= ' + middle + ', ', fraction(w3 * low, w3), '= ' + low),
      'Nimm ganz B. Es bleiben ' + leftover + ' Gewichtseinheiten, daher nimmst du ' + notation(fraction(leftover, w2)) + ' von Gegenstand C.',
      equation(w1 * best, '+', fraction(leftover, w2), '·' + w2 * middle + ' = ' + w1 * best + ' + ' + leftover * middle + ' = ' + value)
    ]
  };
}

function counterFlips(rng) {
  const n = int(rng, 16, 63), bit = int(rng, 1, 4);
  const counts = Array.from({ length: 6 }, (_, index) => Math.floor(n / 2 ** index)).filter(Boolean);
  const total = counts.reduce((a, b) => a + b, 0);
  return {
    prompt: 'Ein binärer 6-Bit-Zähler startet bei null. Führe ' + n + ' Inkremente aus. Wie oft ändert sich Bit ' + bit + ', und wie viele Änderungen gibt es insgesamt? Das ganz rechte Bit hat den Index 0.',
    fields: [numeric('Änderungen von Bit ' + bit, counts[bit]), numeric('Alle Bitänderungen', total)],
    hints: ['Das Bit mit dem Index i ändert sich bei jedem 2ⁱ-ten Inkrement.', 'Addiere die Anzahlen der Änderungen. Ein Bit, das sich nie ändert, trägt 0 bei.'],
    steps: [
      'Für Bit i ergibt die Anzahl der vollen Blöcke der Länge ' + notation(power(2, 'i')) + ' die Anzahl der Änderungen.',
      equation('⌊', fraction(n, power(2, bit)), '⌋ = ' + counts[bit]),
      'Addiere die Bitänderungen vom niedrigsten Bit aufwärts.' + equation(counts.join(' + ') + ' = ' + total)
    ]
  };
}

function highestLevel(rng) {
  const [a, b] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
  const level = int(rng, 2, 5);
  const p = a / b;
  const numerator = a ** (level - 1), denominator = b ** (level - 1);
  return {
    prompt: 'Die Basisliste ist L₁. Berechne für unabhängige Beförderungsversuche die Wahrscheinlichkeit, dass ein Schlüssel L' + level + ' erreicht, und die Wahrscheinlichkeit, dass dies seine höchste Liste ist.',
    given: equation('p = ', fraction(a, b)),
    fields: [numeric('Wahrscheinlichkeit, L' + level + ' zu erreichen', p ** (level - 1), true),
      numeric('Wahrscheinlichkeit, dass L' + level + ' die höchste ist', p ** (level - 1) * (1 - p), true)],
    hints: ['Du beginnst vor dem ersten Versuch auf Ebene L₁.', 'Damit es die höchste Liste ist, muss der nächste Versuch scheitern.'],
    steps: [
      'Um L' + level + ' zu erreichen, braucht es ' + (level - 1) + ' aufeinanderfolgende Erfolge.',
      equation(power(['(', fraction(a, b), ')'], level - 1), '=', fraction(numerator, denominator)),
      'Damit genau dies die höchste Liste ist, braucht es noch einen Misserfolg.' + equation(fraction(numerator, denominator), '·', fraction(b - a, b), '=', fraction(numerator * (b - a), denominator * b))
    ]
  };
}

function blackHeight(rng) {
  const center = int(rng, 15, 50), size = int(rng, 2, 6);
  const keys = [0, -1, 1, -2, 2, 3].slice(0, size).map(offset => center + offset * 3);
  const [{ tree }] = redBlackTrace(keys, 'inspect', []);
  const paths = pathsToNull(tree);
  const rows = [];
  function visit(node) {
    if (node.key === null) return;
    rows.push([node.key, node.color === 'black' ? 'Schwarz' : 'Rot', node.left.key ?? 'NULL', node.right.key ?? 'NULL']);
    visit(node.left);
    visit(node.right);
  }
  visit(tree);
  return {
    prompt: 'Ergänze die impliziten NULL-Blätter und bestimme ihre Anzahl und die Schwarzhöhe der Wurzel ' + tree.key + '.',
    given: table(['Schlüssel', 'Farbe', 'Links', 'Rechts'], rows, 'Knoten des Rot-Schwarz-Baums'),
    fields: [numeric('Anzahl der NULL-Blätter', paths.length), numeric('Schwarzhöhe der Wurzel', paths[0].count)],
    hints: ['Jedes fehlende Kind ist ein eigener Platz für ein NULL-Blatt.', 'Zähle für die Schwarzhöhe die schwarzen Knoten nach der Wurzel, einschließlich des abschließenden NULL.'],
    steps: [
      'Du hast ' + 2 * size + ' Kindplätze, von denen ' + (size - 1) + ' zu einem Knoten mit Schlüssel führen. Es bleiben ' + paths.length + ' NULL-Blätter.',
      ...paths.map(({ nodes, count }) => nodes.map(node => node.key === null ? 'NULL' : node.key + (node.color === 'black' ? ' (schwarz)' : ' (rot)')).join(' → ')
        + '. Ohne die Wurzel hat dieser Pfad ' + count + ' schwarze Knoten.'),
      'Die Anzahl schwarzer Knoten ist auf all diesen Pfaden gleich, daher gilt bh(' + tree.key + ') = ' + paths[0].count + '.'
    ]
  };
}

function bTreeCapacity(rng) {
  const m = pick(rng, [3, 5, 7, 9]), h = int(rng, 1, 3);
  const capacity = m ** (h + 1) - 1;
  return {
    prompt: 'Ein B-Baum der Ordnung ' + m + ' hat die Höhe ' + h + '. Die Wurzel liegt in der Tiefe 0. Wie viele Schlüssel passen höchstens hinein, und wie viele Blätter gibt es dann?',
    fields: [numeric('Maximale Anzahl an Schlüsseln', capacity), numeric('Anzahl der Blätter bei diesem Maximum', m ** h)],
    hints: ['In der Tiefe i gibt es höchstens mⁱ Knoten.', 'Jeder volle Knoten enthält m−1 Schlüssel.'],
    steps: [
      'Ein vollständiger Baum hat in den Tiefen 0 bis ' + h + ' der Reihe nach ' + Array.from({ length: h + 1 }, (_, i) => m ** i).join(', ') + ' Knoten. Die Anzahl der Blätter liest du aus der letzten Tiefe ab.',
      equation((m - 1) + '·', sum('i=0', h), power(m, 'i'), '=', power(m, h + 1), '−1 = ' + capacity)
    ]
  };
}

function safeCut(rng) {
  const [ab, bc, cd] = [int(rng, 1, 5), int(rng, 2, 7), int(rng, 1, 5)];
  const ac = bc + int(rng, 1, 6), bd = bc + int(rng, 1, 5);
  return {
    prompt: 'AB und CD wurden gewählt. Bestimme die leichte Kante über den Schnitt S = {A,B} und das Gesamtgewicht des entstehenden aufspannenden Baums.',
    given: table(['Kante', 'Gewicht'], [['AB', ab], ['AC', ac], ['BC', bc], ['BD', bd], ['CD', cd]], 'Ungerichteter Graph'),
    fields: [single('Leichte Kante über den Schnitt', 'BC', ['AB', 'AC', 'BD', 'CD'], rng), numeric('Gesamtgewicht des Baums nach dem Hinzufügen', ab + cd + bc)],
    hints: ['Eine Kante überquert den Schnitt, wenn genau ein Endpunkt in S liegt.', 'Addiere für das Gesamtgewicht alle drei gewählten Kanten.'],
    steps: [
      'AB bleibt ganz in S, und CD im anderen Teil. Der Schnitt respektiert {AB, CD}.',
      'AC, BC und BD überqueren den Schnitt. Unter ihren Gewichten ' + ac + ', ' + bc + ' und ' + bd + ' ist das Gewicht von BC das kleinste.',
      equation('w(AB)+w(CD)+w(BC)=' + ab + ' + ' + cd + ' + ' + bc + ' = ' + (ab + cd + bc))
    ]
  };
}

function bellmanFord(rng) {
  const a = int(rng, 5, 12), drop = int(rng, 2, 5), direct = a + int(rng, 1, 6);
  return {
    prompt: 'Führe Bellman–Ford von A aus. Entspanne in jedem Durchlauf die Kanten in der angegebenen Reihenfolge und übernimm die Änderung sofort. Bestimme dist(C) nach dem ersten und nach dem zweiten Durchlauf.',
    given: table(['Kante', 'Gewicht'], [['B → C', '−' + drop], ['A → C', direct], ['A → B', a]], 'Reihenfolge der Kantenentspannung'),
    fields: [numeric('dist(C) nach Durchlauf 1', direct), numeric('dist(C) nach Durchlauf 2', a - drop)],
    hints: ['Anfangs ist dist(A)=0, während dist(B)=dist(C)=∞.', 'Die Kante B → C kommt in beiden Durchläufen zuerst.'],
    steps: [
      'Im ersten Durchlauf ist B noch nicht erreicht, wenn du B → C ansiehst. A → C setzt dist(C) = ' + direct + ', und A → B setzt dist(B) = ' + a + '.',
      'Im zweiten Durchlauf ist B → C gespannt.' + equation(a + ' − ' + drop + ' = ' + (a - drop) + ' < ' + direct),
      'Die Entspannung setzt pred(C) = B und dist(C) = ' + (a - drop) + '. Die übrigen Kanten verbessern die Distanzen nicht mehr.'
    ]
  };
}

function circuitCount(rng) {
  const [a, b, c] = pick(rng, [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]);
  const usingAnd = rng() < 0.5, inverted = rng() < 0.5;
  const middle = '(' + a + (usingAnd ? ' ∧ ' : ' ∨ ') + b + ')';
  const finalTerm = inverted ? '¬' + c : c;
  const answer = usingAnd ? 1 : 3;
  const required = inverted ? '0' : '1';
  return {
    prompt: 'Zähle die Belegungen dreier Variablen, für die die Ausgabe der Schaltung 1 ist. Welcher Wert der dritten Variable kann die Ausgabe 1 liefern?',
    given: equation('Ausgabe = ' + middle + ' ∧ ' + finalTerm),
    fields: [numeric('Anzahl der Belegungen mit Ausgabe 1', answer), single('Erforderlicher Wert der Variable ' + c, required, [inverted ? '1' : '0'], rng)],
    hints: ['Die abschließende Konjunktion verlangt, dass beide Eingaben 1 sind.', 'Zähle dann nur die Wertepaare der ersten beiden Eingaben.'],
    steps: [
      'Das Ausgabe-UND verlangt ' + finalTerm + ' = 1, daher muss ' + c + ' gleich ' + required + ' sein.',
      usingAnd ? 'Das erste UND ergibt nur für das Paar (1,1) den Wert 1.' : 'Das erste ODER ergibt für drei Paare (0,1), (1,0) und (1,1) den Wert 1.',
      'Bei fester dritter Variable beträgt die gesuchte Anzahl der Belegungen ' + number(answer) + '.'
    ]
  };
}

export const practiceTypes = [
  ['polynomial-bounds', 'P01', 'Polynomgrenzen', 'Folien 21–39', boundingPolynomial],
  ['exact-recurrence', 'P02', 'Genaue Kosten eines Rekursionsbaums', 'Folien 33–41', exactRecurrence],
  ['recurrence-sum', 'P03', 'Entwicklung einer Rekurrenz zur Summe', 'Folien 72–78', recurrenceSum],
  ['matrix-chain', 'P04', 'Klammerung eines Matrixprodukts', 'Folien 55–81', matrixChain],
  ['fractional-knapsack', 'P05', 'Fraktionaler Rucksack', 'Folien 48–57', fractionalKnapsack],
  ['counter-flips', 'P06', 'Aggregatzählung von Bitänderungen', 'Folien 12–16', counterFlips],
  ['skip-highest', 'P07', 'Wahrscheinlichkeit, eine Ebene zu erreichen', 'Folien 27–42', highestLevel],
  ['rb-null-paths', 'P08', 'NULL-Blätter und Schwarzhöhe', 'Folien 14–16', blackHeight],
  ['b-tree-capacity', 'P09', 'Kapazität eines B-Baums', 'Folien 40–47', bTreeCapacity],
  ['safe-cut', 'P10', 'Leichte Kante über einen Schnitt', 'Folien 77–85', safeCut],
  ['bellman-ford', 'P11', 'Kantenentspannung in Bellman–Ford', 'Folien 61–80', bellmanFord],
  ['circuit-count', 'P12', 'Zählen von Belegungen mit Ausgabe 1', 'Folien 4–36', circuitCount]
];
