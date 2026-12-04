import { int, pick, shuffle, math, numeric, single, multi, table } from './problem-format.mjs';
import { notation, power } from './math-html.mjs';

function chainedHash(rng) {
  const m = pick(rng, [5, 7, 11, 13]);
  const bucket = int(rng, 0, m - 1);
  const keys = shuffle([
    ...shuffle([1, 2, 3, 4, 5, 6, 7], rng).slice(0, 3).map(a => a * m + bucket),
    ...shuffle([1, 2, 3, 4], rng).map(i => i * m + (bucket + i) % m)
  ], rng);
  const chain = keys.filter(key => key % m === bucket).reverse();
  const wrongKey = keys.find(key => key % m !== bucket);
  return {
    prompt: 'Eine leere Hashtabelle hat ' + m + ' Fächer (von 0 bis ' + (m - 1) + '). Füge die Schlüssel in der gegebenen Reihenfolge mit der Operation CH-Insert ein. Berechne den Kopf von Fach T[' + bucket + '] und den Lastfaktor α.',
    given: math('h(k) = k mod ' + m + ' · Schlüssel: ' + keys.join(', ')),
    fields: [single('Schlüssel am Kopf von Fach T[' + bucket + ']', String(chain[0]), [...chain.slice(1), wrongKey].map(String), rng), numeric('Lastfaktor α', keys.length / m, true)],
    hints: ['Berechne für jeden Schlüssel den Rest bei der Division durch m.', 'CH-Insert fügt am Anfang der Liste im Fach ein. In α = n/m bezeichnet n die Gesamtzahl der Elemente.'],
    steps: ['Abbildung der Reihe nach: ' + keys.map(key => math(key + ' mod ' + m + ' = ' + key % m)).join(', ') + '.',
      'In Fach ' + bucket + ' gelangen die Schlüssel ' + [...chain].reverse().join(', ') + '. Jeder neue kommt an den Kopf, daher lautet die Liste vom Kopf an ' + chain.join(' → ') + '.',
      'Der Kopf ist ' + chain[0] + '. In allen ' + m + ' Fächern liegen zusammen ' + keys.length + ' Elemente, also ist ' + math('α = ' + keys.length + '/' + m) + '.']
  };
}

function skipList(rng) {
  const p = pick(rng, [0.25, 0.5, 0.75]);
  const key = int(rng, 11, 89);
  const promotions = int(rng, 0, 3);
  const tosses = [...Array.from({ length: promotions }, () => int(rng, 1, p * 100) / 100), int(rng, p * 100 + 1, 99) / 100];
  const text = value => String(value).replace('.', ',');
  const target = int(rng, 2, 4);
  const required = target - 1;
  const level = 'L<sub>' + target + '</sub>';
  const probability = p ** required;
  return {
    prompt: 'Füge den Schlüssel ' + key + ' gemäß dem Pseudocode Insert(k) in eine Skip-Liste ein. In welcher höchsten Liste erscheint er nach den gegebenen Ergebnissen von rand()? Berechne für dasselbe p die Wahrscheinlichkeit, dass ein beliebiger neuer Schlüssel ' + level + ' erreicht.',
    given: math('p = ' + text(p) + ' · Ergebnisse von rand(): ' + tosses.map(text).join(' / ')),
    fields: [numeric('Index der höchsten Liste (z. B. 1 für L₁)', promotions + 1), numeric('Wahrscheinlichkeit, L' + target + ' zu erreichen (von 0 bis 1)', probability, true)],
    hints: ['Jeder Schlüssel kommt in die unterste Liste L₁.', 'Für jede Beförderung lautet die Bedingung rand() ≤ p. Zähle die Schritte von L₁ bis ' + level + '.'],
    steps: ['Insert(k) setzt ' + key + ' in L₁, rechts von seinem Vorgänger.',
      ...tosses.map((value, i) => 'Ergebnis ' + text(value) + (value <= p ? ' ≤ ' + text(p) + ' fügt eine Kopie in L<sub>' + (i + 2) + '</sub> ein.' : ' &gt; ' + text(p) + ' beendet das Hinzufügen.')),
      'Die höchste Liste ist L<sub>' + (promotions + 1) + '</sub>. Für ' + level + ' beträgt die Zahl der Beförderungen ' + required
      + ', also ist die Wahrscheinlichkeit ' + notation(power('p', required), '= ' + text(probability)) + '.']
  };
}

function traversal(rng) {
  const names = shuffle(['A', 'B', 'C', 'D', 'E', 'F', 'G'], rng);
  const [a, b, c, d, e, f, g] = names;
  const first = pick(rng, ['PREORDER', 'INORDER', 'POSTORDER']);
  const second = pick(rng, ['PREORDER', 'INORDER', 'POSTORDER'].filter(name => name !== first));
  const orders = {
    PREORDER: [a, b, e, f, c, d, g],
    INORDER: [e, b, f, a, c, g, d],
    POSTORDER: [e, f, b, c, g, d, a]
  };
  const rule = { PREORDER: 'die Wurzel, dann alle Teilbäume der Reihe nach', INORDER: 'den ersten Teilbaum, die Wurzel, dann die übrigen Teilbäume der Reihe nach', POSTORDER: 'alle Teilbäume der Reihe nach, dann die Wurzel' };
  const sequence = order => orders[order].join(', ');
  const select = name => single(name + '()', sequence(name),
    [...Object.keys(orders).filter(n => n !== name).map(sequence), [...orders[name]].reverse().join(', ')], rng);
  return {
    prompt: 'Bestimme die Besuchsreihenfolge des geordneten Baums für ' + first + '() und ' + second + '(). Die Kinder sind von links nach rechts aufgeführt.',
    given: table(['Knoten', 'Kinder der Reihe nach'], [[a, [b, c, d].join(', ')], [b, [e, f].join(', ')], [d, g]], 'Die Wurzel ist ' + a + '. Die übrigen Knoten sind Blätter.'),
    fields: [select(first), select(second)],
    hints: ['Trenne zuerst die drei Teilbäume der Wurzel und ihre gegebene Reihenfolge.', 'Für ' + first + ': ' + rule[first] + '. Für ' + second + ': ' + rule[second] + '.'],
    steps: ['Die Wurzel ist ' + a + ', und ihre Teilbäume beginnen der Reihe nach bei ' + [b, c, d].join(', ') + '.',
      ...[first, second].map(name => name + ' besucht ' + rule[name] + '. Der Teilbaum mit der Wurzel ' + b + ' liefert ' + orders[name].filter(x => [b, e, f].includes(x)).join(', ')
        + ', der mit der Wurzel ' + d + ' liefert ' + orders[name].filter(x => [d, g].includes(x)).join(', ') + '. Gesamte Traversierung: <strong>' + sequence(name) + '</strong>.')]
  };
}

function redBlack(rng) {
  const offset = int(rng, 1, 45);
  const gaps = Array.from({ length: 3 }, () => int(rng, 1, 5));
  const [a, b, c] = gaps.map((_, i) => offset + gaps.slice(0, i + 1).reduce((x, y) => x + y, 0));
  const straight = rng() < 0.5;
  const g = c, p = straight ? b : a, x = straight ? a : b;
  const root = straight ? p : x;
  const scenario = straight ? 4 : 3;
  return {
    prompt: 'Füge den Schlüssel ' + x + ' im Bottom-up-Verfahren in einen Rot-Schwarz-Baum ein. Wähle das Szenario mit den Bezeichnungen aus der Vorlesung und bestimme die Wurzel nach der Korrektur.',
    given: math('D = ' + g + ' (schwarz); linkes Kind O = ' + p + ' (rot); rechtes Kind S = NULL (schwarz).') + '<p>Beide Kinder von O sind NULL.</p>',
    fields: [single('Szenario', 'Szenario ' + scenario, [1, 2, 3, 4].filter(i => i !== scenario).map(i => 'Szenario ' + i), rng), numeric('Schlüssel in der Wurzel nach der Korrektur', root)],
    hints: ['Der neue Knoten x wird wie in einem binären Suchbaum eingefügt und rot gefärbt.', 'Der Onkel S ist schwarz. Vergleiche die Seiten der Verbindungen D–O und O–x.'],
    steps: ['x ist das ' + (straight ? 'linke' : 'rechte') + ' Kind von O, und O ist das linke Kind von D. Sowohl x als auch O sind rot, während S schwarz ist.',
      straight ? 'Beide Verbindungen gehen nach links. Färbe in Szenario 4 O schwarz und D rot und rotiere rechts um D.' : 'Die Verbindungen gehen in verschiedene Richtungen. Färbe in Szenario 3 x schwarz und D rot, rotiere links um O und dann rechts um D.',
      'Die Wurzel nach der Rotation ist ' + root + '. Die zwei übrigen Schlüssel liegen gemäß der Ordnung links und rechts von ihr.']
  };
}

function splay(rng) {
  const numbers = [];
  let n = int(rng, 3, 31);
  for (let i = 0; i < 3; i++) {
    n += int(rng, 2, 9);
    numbers.push(n);
  }
  const [a, b, c] = numbers;
  const shape = int(rng, 0, 3);
  const [d, p, x, path, steps] = [
    [c, b, a, 'links dann links', 'Führe eine Rechtsrotation um ' + c + ' aus, dann eine Rechtsrotation um ' + b + '.'],
    [a, b, c, 'rechts dann rechts', 'Führe eine Linksrotation um ' + a + ' aus, dann eine Linksrotation um ' + b + '.'],
    [c, a, b, 'links dann rechts', 'Führe eine Linksrotation um ' + a + ' aus, dann eine Rechtsrotation um ' + c + '.'],
    [a, c, b, 'rechts dann links', 'Führe eine Rechtsrotation um ' + c + ' aus, dann eine Linksrotation um ' + a + '.']
  ][shape];
  const rightChild = x === c ? 'Kein rechtes Kind' : String(x === a ? b : c);
  return {
    prompt: 'Führe im gegebenen binären Suchbaum SPLAY(' + x + ', T) aus. Wie viele Rotationen sind nötig und welcher Schlüssel ist danach das rechte Kind der Wurzel?',
    given: math('Wurzel ' + d + ' → Kind ' + p + ' → Kind ' + x + '.') + '<p>Der Pfad von der Wurzel ist ' + path + '. Der Baum hat genau drei Knoten.</p>',
    fields: [numeric('Anzahl der Rotationen', 2), single('Rechtes Kind der Wurzel', rightChild, [...numbers.map(String), 'Kein rechtes Kind'].filter(value => value !== rightChild), rng)],
    hints: ['x hat sowohl Vater als auch Großvater, daher gilt eines der beiden Szenarien mit zwei Rotationen.', 'Gleiche Seiten ergeben zwei Rotationen in dieselbe Richtung. Verschiedene Seiten verlangen zuerst die Rotation von x mit seinem Vater.'],
    steps: ['Vom Großvater zu x geht man ' + path + ', das ist Szenario ' + (shape < 2 ? '2' : '3') + '.',
      steps + ' Das sind insgesamt zwei Rotationen.',
      'x = ' + x + ' wird zur Wurzel. ' + (rightChild === 'Kein rechtes Kind' ? 'Er ist der größte der Schlüssel, daher hat er kein rechtes Kind.' : 'Das rechte Kind ist ' + rightChild + ', gemäß der Schlüsselordnung nach den Rotationen.')]
  };
}

function bTree(rng) {
  const m = pick(rng, [3, 5, 7, 9]);
  const numbers = [];
  let n = int(rng, 0, 40);
  for (let i = 0; i < m; i++) {
    n += int(rng, 1, 8);
    numbers.push(n);
  }
  const index = int(rng, 0, m - 1);
  const base = numbers.filter((_, i) => i !== index);
  const middle = Math.floor(m / 2);
  return {
    prompt: 'Ein B-Baum der Ordnung ' + m + ' besteht aus einem einzigen Blatt, das zugleich die Wurzel ist. Füge den Schlüssel ' + numbers[index] + ' ein. Bestimme den neuen Wurzelschlüssel und die Anzahl der Schlüssel in seinem linken Kind.',
    given: math('Wurzelblatt: [' + base.join(', ') + ']'),
    fields: [numeric('Schlüssel in der neuen Wurzel', numbers[middle]), numeric('Anzahl der Schlüssel im linken Kind', middle)],
    hints: ['Ein Blatt der Ordnung m darf höchstens m − 1 Schlüssel enthalten.', 'Ordne alle m Schlüssel. Der mittlere geht nach oben, der Rest wird auf zwei Blätter aufgeteilt.'],
    steps: ['Durch Einfügen des Schlüssels an der passenden Stelle entsteht die geordnete Folge [' + numbers.join(', ') + '].',
      'Es sind ' + m + ' Schlüssel, mehr als die erlaubten ' + (m - 1) + '. Der mittlere Schlüssel ' + numbers[middle] + ' wird zur neuen Wurzel.',
      'Das linke Blatt erhält [' + numbers.slice(0, middle).join(', ') + '], das rechte [' + numbers.slice(middle + 1).join(', ') + ']. Das linke enthält ' + middle + ' Schlüssel.']
  };
}

function disjoint(rng) {
  const [a, b, c, d, e, f] = shuffle(['a', 'b', 'c', 'd', 'e', 'f'], rng);
  const variant = rng() < 0.5;
  const operations = [
    ['Union', a, b], ['Union', b, c], ['Union', d, e], ['Union', variant ? c : e, variant ? e : c]
  ];
  const parent = Object.fromEntries([a, b, c, d, e, f].map(x => [x, x]));
  const find = x => parent[x] === x ? x : find(parent[x]);
  const rows = operations.map(([label, x, y]) => {
    const xp = find(x), yp = find(y);
    parent[yp] = xp;
    return label + '(' + x + ', ' + y + '): die Repräsentanten sind ' + xp + ' und ' + yp + '. Setze parent(' + yp + ') = ' + xp + '.';
  });
  const member = variant ? e : c;
  const path = [member];
  while (parent[path.at(-1)] !== path.at(-1)) path.push(parent[path.at(-1)]);
  const root = path.at(-1);
  return {
    prompt: 'Führe die gegebenen Operationen auf disjunkten Mengen aus. Union(x,y) setzt parent(yRep) = xRep ohne Komprimierung. Führe am Ende PC-Find-Set(' + member + ') aus. Was ist der Repräsentant und bei welchen Objekten ändert sich der Zeiger?',
    given: '<pre>Make-Set für ' + [a, b, c, d, e, f].sort().join(', ') + '\n' + operations.map(([op, x, y]) => op + '(' + x + ', ' + y + ')').join('\n') + '</pre>',
    fields: [single('Repräsentant der Menge', root, [a, b, c, d, e, f].filter(i => i !== root).slice(0, 3), rng),
      multi('Objekte, deren parent-Wert sich ändert', [a, b, c, d, e, f].sort().map(x => [x, path.includes(x) && parent[x] !== root]))],
    hints: ['Make-Set(x) setzt zu Beginn parent(x) = x. Suche bei Union zuerst beide Repräsentanten.', 'PC-Find-Set leitet die Knoten auf dem Pfad um. Wer bereits auf die Wurzel zeigt, behält seinen Wert.'],
    steps: [...rows, 'PC-Find-Set folgt ' + path.join(' → ') + ' und liefert ' + root + '. Auf ' + root + ' zeigen nun direkt ' + path.slice(0, -2).join(', ') + '.']
  };
}

export function kruskal(vertices, edges) {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  const component = Object.fromEntries(vertices.map(v => [v, v]));
  const chosen = [];
  const explain = sorted.map(edge => {
    const [a, b, w] = edge;
    if (component[a] === component[b]) return a + '–' + b + ' (' + w + ') überspringen, da sie bereits in derselben Komponente liegen.';
    chosen.push(edge);
    const from = component[b];
    for (const v of vertices) if (component[v] === from) component[v] = component[a];
    return a + '–' + b + ' (' + w + ') hinzufügen und die Komponenten vereinigen.';
  });
  return { sorted, chosen, explain };
}

function mst(rng) {
  const vertices = ['A', 'B', 'C', 'D', 'E'];
  const pairs = [['A','B'], ['A','C'], ['B','C'], ['B','D'], ['C','D'], ['C','E'], ['D','E']];
  const weights = shuffle(Array.from({ length: pairs.length }, (_, i) => i + int(rng, 2, 4) * 10), rng);
  const edges = pairs.map(([a, b], i) => [a, b, weights[i]]);
  const { sorted, chosen, explain } = kruskal(vertices, edges);
  const total = chosen.reduce((sum, [, , w]) => sum + w, 0);
  return {
    prompt: 'Bestimme mit dem Algorithmus von Kruskal die Kanten des minimalen Spannbaums (MST) und das Gesamtgewicht. Der Graph ist ungerichtet.',
    given: table(['Kante', 'w'], shuffle(edges, rng).map(([a,b,w]) => [a + '–' + b, w]), 'Kantengewichte'),
    fields: [numeric('Gesamtgewicht w(T)', total), multi('Kanten im MST', edges.map(edge => [edge[0] + '–' + edge[1], chosen.includes(edge)]))],
    hints: ['Jeder Knoten beginnt als eigene Menge. Sortiere die Kanten aufsteigend nach w.', 'Füge eine Kante nur hinzu, wenn die Repräsentanten ihrer Endpunkte verschieden sind.'],
    steps: ['Sortierte Kanten: ' + sorted.map(([a, b, w]) => a + '–' + b + ' (' + w + ')').join(', ') + '.', ...explain,
      'Der MST enthält ' + chosen.length + ' Kanten. ' + math('w(T) = ' + chosen.map(x => x[2]).join(' + ') + ' = ' + total) + '.']
  };
}

function graphTraversal(rng) {
  const nodes = ['A', 'B', 'C', 'D', 'E', 'F'];
  const [a, b, c, d, e, f] = shuffle(nodes, rng);
  const start = rng() < 0.5 ? a : b;
  const adj = {
    [a]: [b, c], [b]: [a, d], [c]: [a, d, e], [d]: [b, c, f], [e]: [c, f], [f]: [d, e]
  };
  if (rng() < 0.5) {
    adj[b].push(e);
    adj[e].push(b);
  }
  if (rng() < 0.5) {
    adj[a].push(f);
    adj[f].push(a);
  }
  for (const row of Object.values(adj)) row.sort();
  const dfs = [];
  function visit(v) {
    if (dfs.includes(v)) return;
    dfs.push(v);
    for (const w of adj[v]) visit(w);
  }
  visit(start);
  const bfs = [start];
  const bfsSteps = [];
  for (const v of bfs) {
    const next = adj[v].filter(w => !bfs.includes(w));
    bfs.push(...next);
    bfsSteps.push(v + ' fügt hinzu: ' + (next.join(', ') || '∅'));
  }
  const sequence = x => x.join(', ');
  function field(name, route, other) {
    const alternatives = new Set();
    for (const candidate of [other, [...route].reverse(), [start, ...route.slice(1).reverse()], [start, ...nodes.filter(v => v !== start)]]) {
      if (sequence(candidate) !== sequence(route)) alternatives.add(sequence(candidate));
    }
    return single(name, sequence(route), shuffle([...alternatives], rng).slice(0, 3), rng);
  }
  return {
    prompt: 'Bestimme die Reihenfolge der Erstbesuche ab dem Knoten ' + start + ' für rekursive DFS und für BFS. Betrachte in beiden Fällen die Nachbarn alphabetisch. Markiere bei BFS einen Knoten, wenn er in die Warteschlange gelegt wird.',
    given: table(['Knoten', 'Nachbarn'], nodes.map(v => [v, sequence(adj[v])]), 'Ungerichteter Graph als Adjazenzliste'),
    fields: [field('DFS', dfs, bfs), field('BFS', bfs, dfs)],
    hints: ['Rekursive DFS geht bis zum Ende eines Zweigs, bevor sie zurückkehrt.', 'BFS nimmt den nächsten Knoten vom Anfang der Warteschlange und hängt seine noch unmarkierten Nachbarn hinten an.'],
    steps: ['Markiere ' + start + ', sobald die Traversierung beginnt.',
      'Setze bei DFS in jedem Knoten rekursiv über den ersten noch unmarkierten Nachbarn fort. Reihenfolge der Erstbesuche: <strong>' + sequence(dfs) + '</strong>.',
      'Beginne bei BFS mit der Warteschlange [' + start + ']. Hinzufügungen bei der Verarbeitung: ' + bfsSteps.join(' · ') + '. Reihenfolge der Erstbesuche: <strong>' + sequence(bfs) + '</strong>.']
  };
}

export function dijkstra(nodes, edges, s) {
  const dist = Object.fromEntries(nodes.map(v => [v, v === s ? 0 : Infinity]));
  const pred = {};
  const seen = new Set();
  const steps = [];
  while (seen.size < nodes.length) {
    const v = nodes.filter(u => !seen.has(u)).sort((u, w) => dist[u] - dist[w])[0];
    seen.add(v);
    const change = [];
    for (const [, to, w] of edges.filter(edge => edge[0] === v)) {
      if (dist[v] + w < dist[to]) {
        dist[to] = dist[v] + w;
        pred[to] = v;
        change.push(math('dist(' + to + ') = ' + dist[v] + ' + ' + w + ' = ' + dist[to] + ', pred(' + to + ') = ' + v));
      }
    }
    steps.push('Entnimm ' + v + ' mit dist = ' + dist[v] + '. ' + (change.length ? change.join(' · ') + '.' : 'Keine Aktualisierungen.'));
  }
  return { dist, pred, steps };
}

function shortest(rng) {
  const [s, a, b, c, t] = shuffle(['A','B','C','D','E'], rng);
  const ra = int(rng, 4, 10);
  const rb = int(rng, 1, 3);
  const ba = int(rng, 1, 4);
  const at = int(rng, 1, 5);
  const bc = int(rng, 2, 7);
  const ct = int(rng, 2, 8);
  const edges = [[s,a,ra], [s,b,rb], [b,a,ba], [a,t,at], [b,c,bc], [c,t,ct], [b,t,rb+ba+at+2]];
  const nodes = [s,a,b,c,t].sort();
  const { dist, pred, steps } = dijkstra(nodes, edges, s);
  const path = [t];
  while (path[0] !== s) path.unshift(pred[path[0]]);
  return {
    prompt: 'Bestimme mit dem Algorithmus von Dijkstra dist(' + t + ') und pred(' + t + ') von der Quelle ' + s + ' aus. Löse Gleichstände bei der Entnahme alphabetisch auf. Behalte bei gleichen Kosten den alten Vorgänger.',
    given: table(['Kante', 'w'], shuffle(edges, rng).map(([from, to, w]) => [from + ' → ' + to, w]), 'Gerichteter gewichteter Graph'),
    fields: [numeric('dist(' + t + ') von der Quelle ' + s, dist[t]), single('pred(' + t + ') im Baum der kürzesten Wege', pred[t], nodes.filter(v => v !== t && v !== pred[t]), rng)],
    hints: ['Beginne mit dist(s) = 0 und dist(v) = ∞ für jeden anderen Knoten.', 'Entnimm den Knoten mit der kleinsten Entfernung. Entspanne die Kante (u,v), wenn dist(u) + w(u,v) &lt; dist(v).'],
    steps: ['Setze dist(' + s + ') = 0, die übrigen Entfernungen auf ∞ und alle Vorgänger auf NULL.', ...steps,
      'Folge pred von ' + t + ' rückwärts und kehre die Reihenfolge um. Der Weg ist <strong>' + path.join(' → ') + '</strong> mit dem Gesamtgewicht ' + dist[t] + '.']
  };
}

const boolOperations = [
  { name: '∧', eval: (a,b) => a && b },
  { name: '∨', eval: (a,b) => a || b }
];

function sat(rng) {
  const [a, b, c] = shuffle(['a','b','c'], rng);
  const negate = Array.from({length:3}, () => rng() < 0.5);
  const left = pick(rng, boolOperations), right = pick(rng, boolOperations);
  const values = [a,b,c].map(() => int(rng,0,1));
  const [av,bv,cv] = values.map((x,i) => negate[i] ? 1 - x : x);
  const [al,bl,cl] = [a,b,c].map((x,i) => (negate[i] ? '¬' : '') + x);
  const mid = left.eval(av,bv);
  const out = right.eval(mid,cv);
  return {
    prompt: 'Prüfe, ob die gegebene Eingabe ein Erfüllbarkeitsnachweis für den Schaltkreis ist. Berechne den Zwischenwert x und die Ausgabe y. Verwende 0 für falsch und 1 für wahr.',
    given: math('x = (' + al + ' ' + left.name + ' ' + bl + '), &nbsp; y = (x ' + right.name + ' ' + cl + ')') + '<p>Eingabe: ' + [a,b,c].map((v,i) => v + ' = ' + values[i]).join(', ') + '.</p>',
    fields: [single('Wert von x', String(mid), [String(1-mid)], rng), single('Ist diese Eingabe ein Erfüllbarkeitsnachweis?', out ? 'Ja, y = 1' : 'Nein, y = 0', [out ? 'Nein, y = 0' : 'Ja, y = 1'], rng)],
    hints: ['Wende zuerst die Negationen auf die Eingabevariablen an, wo nötig.', 'Berechne x vor y. Ein Erfüllbarkeitszeuge muss eine wahre Ausgabe liefern.'],
    steps: ['Nach den Negationen gilt ' + [al,bl,cl].map((v,i) => v + ' = ' + [av,bv,cv][i]).join(', ') + '.',
      'Setze in das erste Gatter ein: ' + math('x = ' + av + ' ' + left.name + ' ' + bv + ' = ' + mid) + '.',
      'Die Ausgabe ist ' + math('y = ' + mid + ' ' + right.name + ' ' + cv + ' = ' + out) + '. ' + (out ? 'Ein Erfüllbarkeitsnachweis wurde gefunden.' : 'Diese Eingabe ist kein Erfüllbarkeitsnachweis. Prüfe für eine Aussage über den Schaltkreis auch die übrigen Eingaben.')]
  };
}

function reduction(rng) {
  const [u,v] = shuffle(['a','b','c','d','e','f'],rng).slice(0,2);
  const [x,y] = shuffle(['x','y','z'],rng).slice(0,2);
  const g = pick(rng,boolOperations);
  const not = rng() < 0.5;
  const wire = not ? '¬' + x : '(' + x + ' ∨ ' + u + ')';
  const other = not ? '(' + x + ' ∧ ' + v + ')' : '¬' + x;
  const gate = (g === boolOperations[0] ? 'UND (' : 'ODER (') + u + ', ' + v + ')';
  const flip = g === boolOperations[0] ? '∨' : '∧';
  const term = (op, out = y) => '(' + x + ' = (' + u + ' ' + op + ' ' + v + ')) ∧ (' + out + ' = ' + wire + ') ∧ ' + y;
  return {
    prompt: 'Reduziere die Erfüllbarkeit des gegebenen Schaltkreises mit dem Verfahren aus den Folien auf SAT. Welche Formel verknüpft die Gatter und verlangt eine wahre Ausgabe des Schaltkreises?',
    given: '<p>Das erste Gatter ist ' + gate + ' mit der Ausgabe ' + math(x) + '. Das zweite liefert ' + math(y + ' = ' + wire) + '. Die Ausgabe des Schaltkreises ist ' + math(y) + '.</p>',
    fields: [single('Formel, die die Erfüllbarkeit des Schaltkreises beschreibt', term(g.name), [
      term(flip),
      '(' + x + ' = (' + u + ' ' + g.name + ' ' + v + ')) ∧ (' + y + ' = ' + other + ') ∧ ' + y,
      '(' + x + ' = (' + u + ' ' + g.name + ' ' + v + ')) ∧ (' + y + ' = ' + wire + ') ∧ ¬' + y
    ],rng)],
    hints: ['Weise der Ausgabe jedes Gatters eine eigene Zwischenvariable zu.', 'Verbinde die Gleichungen der Gatter durch Konjunktion und füge dann die Ausgabevariable als eigene Bedingung hinzu.'],
    steps: ['Das erste Gatter wird geschrieben als ' + math(x + ' = (' + u + ' ' + g.name + ' ' + v + ')') + '.',
      'Das zweite Gatter liefert ' + math(y + ' = ' + wire) + '. Die Gleichung stellt sicher, dass die Zwischenvariable genau den Wert der Ausgabe ihres Gatters hat.',
      'Füge der Konjunktion die Bedingung ' + math(y) + ' hinzu, damit die Ausgabe 1 ist. Die gesamte Formel lautet ' + math(term(g.name)) + '.']
  };
}

export const laterTypes = [
  ['chained-hash', 'P07', 'Verkettetes Hashing', 'Folien 13–19', chainedHash],
  ['skip-list', 'P07', 'Skip-Liste', 'Folien 22–31', skipList],
  ['tree-traversal', 'P08', 'Traversierung eines geordneten Baums', 'Folien 8–11', traversal],
  ['red-black', 'P08', 'Einfügen in einen Rot-Schwarz-Baum', 'Folien 20–27', redBlack],
  ['splay', 'P09', 'Selbstanpassender Baum', 'Folien 13–18', splay],
  ['b-tree', 'P09', 'Einfügen in einen B-Baum', 'Folien 34–42', bTree],
  ['disjoint', 'P10', 'Disjunkte Mengen', 'Folien 12–13, 33–35', disjoint],
  ['mst', 'P10', 'Algorithmus von Kruskal', 'Folien 49, 59–64', mst],
  ['graph-traversal', 'P11', 'Graphtraversierung mit DFS und BFS', 'Folien 6–18', graphTraversal],
  ['shortest', 'P11', 'Algorithmus von Dijkstra', 'Folien 31–42', shortest],
  ['sat', 'P12', 'Prüfung der Erfüllbarkeit eines Schaltkreises', 'Folien 6–11', sat],
  ['reduction', 'P12', 'Reduktion eines Schaltkreises auf SAT', 'Folien 26–32', reduction]
];
