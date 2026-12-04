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
    prompt: 'Prazna hash tablica ima ' + m + ' pretinaca (od 0 do ' + (m - 1) + '). Ključeve dodaj zadanim redom operacijom CH-Insert. Izračunaj glavu pretinca T[' + bucket + '] i faktor popunjenosti α.',
    given: math('h(k) = k mod ' + m + ' · ključevi: ' + keys.join(', ')),
    fields: [single('Ključ na glavi pretinca T[' + bucket + ']', String(chain[0]), [...chain.slice(1), wrongKey].map(String), rng), numeric('Faktor popunjenosti α', keys.length / m, true)],
    hints: ['Za svaki ključ izračunaj ostatak pri dijeljenju s m.', 'CH-Insert dodaje na početak liste u pretincu. U α = n/m, n označava ukupan broj elemenata.'],
    steps: ['Preslikavanje redom: ' + keys.map(key => math(key + ' mod ' + m + ' = ' + key % m)).join(', ') + '.',
      'U pretinac ' + bucket + ' ulaze ključevi ' + [...chain].reverse().join(', ') + '. Svaki novi stiže na glavu, pa lista od glave glasi ' + chain.join(' → ') + '.',
      'Glava je ' + chain[0] + '. U svih ' + m + ' pretinaca je ' + keys.length + ' elemenata, pa je ' + math('α = ' + keys.length + '/' + m) + '.']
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
    prompt: 'U preskočnu listu dodaj ključ ' + key + ' prema pseudokodu Insert(k). Na kojoj se najvišoj listi pojavi nakon zadanih ishoda rand()? Za isti p izračunaj vjerojatnost da bilo koji novi ključ dosegne ' + level + '.',
    given: math('p = ' + text(p) + ' · ishodi rand(): ' + tosses.map(text).join(' / ')),
    fields: [numeric('Indeks najviše liste (npr. 1 za L₁)', promotions + 1), numeric('Vjerojatnost dosezanja L' + target + ' (od 0 do 1)', probability, true)],
    hints: ['Svaki ključ ulazi u donju listu L₁.', 'Za svako podizanje uvjet je rand() ≤ p. Prebroji korake od L₁ do ' + level + '.'],
    steps: ['Insert(k) postavlja ' + key + ' u L₁, desno od prethodnika.',
      ...tosses.map((value, i) => 'Ishod ' + text(value) + (value <= p ? ' ≤ ' + text(p) + ' dodaje kopiju u L<sub>' + (i + 2) + '</sub>.' : ' &gt; ' + text(p) + ' zaustavlja dodavanje.')),
      'Najviša lista je L<sub>' + (promotions + 1) + '</sub>. Za ' + level + ' broj promocija je ' + required
      + ', pa je vjerojatnost ' + notation(power('p', required), '= ' + text(probability)) + '.']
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
  const rule = { PREORDER: 'korijen pa sva podstabla redom', INORDER: 'prvo podstablo, korijen, pa ostala podstabla redom', POSTORDER: 'sva podstabla redom pa korijen' };
  const sequence = order => orders[order].join(', ');
  const select = name => single(name + '()', sequence(name),
    [...Object.keys(orders).filter(n => n !== name).map(sequence), [...orders[name]].reverse().join(', ')], rng);
  return {
    prompt: 'Odredi redoslijed obilaska uređenog stabla za ' + first + '() i ' + second + '(). Djeca su zapisana slijeva nadesno.',
    given: table(['Čvorište', 'Djeca redom'], [[a, [b, c, d].join(', ')], [b, [e, f].join(', ')], [d, g]], 'Korijen je ' + a + '. Ostala čvorišta su listovi.'),
    fields: [select(first), select(second)],
    hints: ['Najprije izdvoji tri podstabla korijena i njihov zadani redoslijed.', 'Za ' + first + ': ' + rule[first] + '. Za ' + second + ': ' + rule[second] + '.'],
    steps: ['Korijen je ' + a + ', a njegova podstabla počinju redom u ' + [b, c, d].join(', ') + '.',
      ...[first, second].map(name => name + ' obilazi ' + rule[name] + '. Podstablo s korijenom ' + b + ' daje ' + orders[name].filter(x => [b, e, f].includes(x)).join(', ')
        + ', a ono s korijenom ' + d + ' daje ' + orders[name].filter(x => [d, g].includes(x)).join(', ') + '. Cijeli obilazak: <strong>' + sequence(name) + '</strong>.')]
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
    prompt: 'U crveno-crno stablo dodaj ključ ' + x + ' pristupom od dna prema vrhu. Odaberi scenarij u oznakama s predavanja i odredi korijen nakon popravka.',
    given: math('D = ' + g + ' (crn); lijevo dijete O = ' + p + ' (crveno); desno dijete S = NULL (crn).') + '<p>Oba O-ova djeteta su NULL.</p>',
    fields: [single('Scenarij', 'Scenarij ' + scenario, [1, 2, 3, 4].filter(i => i !== scenario).map(i => 'Scenarij ' + i), rng), numeric('Ključ u korijenu nakon popravka', root)],
    hints: ['Novi čvor x umetne se kao u binarnom stablu pretraživanja i oboji crveno.', 'Stric S je crn. Usporedi strane veza D–O i O–x.'],
    steps: ['x je ' + (straight ? 'lijevo' : 'desno') + ' dijete O, a O je lijevo dijete D. Oba su x i O crvena, dok je S crn.',
      straight ? 'Obje veze idu lijevo. U scenariju 4 O oboji crno, D crveno i desno rotiraj oko D.' : 'Veze idu u različitim smjerovima. U scenariju 3 x oboji crno, D crveno, lijevo rotiraj oko O pa desno oko D.',
      'Korijen nakon rotacije je ' + root + '. Dva preostala ključa su mu lijevo i desno prema poretku.']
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
    [c, b, a, 'lijevo pa lijevo', 'Izvedi desnu rotaciju oko ' + c + ', zatim desnu oko ' + b + '.'],
    [a, b, c, 'desno pa desno', 'Izvedi lijevu rotaciju oko ' + a + ', zatim lijevu oko ' + b + '.'],
    [c, a, b, 'lijevo pa desno', 'Izvedi lijevu rotaciju oko ' + a + ', zatim desnu oko ' + c + '.'],
    [a, c, b, 'desno pa lijevo', 'Izvedi desnu rotaciju oko ' + c + ', zatim lijevu oko ' + a + '.']
  ][shape];
  const rightChild = x === c ? 'Nema desnog djeteta' : String(x === a ? b : c);
  return {
    prompt: 'U zadanom binarnom stablu pretraživanja izvedi SPLAY(' + x + ', T). Koliko rotacija treba i koji ključ je zatim desno dijete korijena?',
    given: math('Korijen ' + d + ' → dijete ' + p + ' → dijete ' + x + '.') + '<p>Put od korijena je ' + path + '. Stablo ima točno tri čvorišta.</p>',
    fields: [numeric('Broj rotacija', 2), single('Desno dijete korijena', rightChild, [...numbers.map(String), 'Nema desnog djeteta'].filter(value => value !== rightChild), rng)],
    hints: ['x ima i oca i djeda, pa se primjenjuje jedan od dvaju scenarija s dvije rotacije.', 'Jednake strane daju dvije rotacije u istom smjeru. Različite strane traže najprije rotaciju x-a s ocem.'],
    steps: ['Od djeda do x-a ide se ' + path + ', što je scenarij ' + (shape < 2 ? '2' : '3') + '.',
      steps + ' To su ukupno dvije rotacije.',
      'x = ' + x + ' postaje korijen. ' + (rightChild === 'Nema desnog djeteta' ? 'Najveći je od ključeva, pa nema desno dijete.' : 'Desno dijete je ' + rightChild + ', prema poretku ključeva nakon rotacija.')]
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
    prompt: 'B-stablo reda ' + m + ' sastoji se od jednog lista koji je ujedno korijen. Dodaj ključ ' + numbers[index] + '. Odredi novi korijenski ključ i broj ključeva u njegovu lijevom djetetu.',
    given: math('Korijenski list: [' + base.join(', ') + ']'),
    fields: [numeric('Ključ u novom korijenu', numbers[middle]), numeric('Broj ključeva u lijevom djetetu', middle)],
    hints: ['List reda m smije sadržavati najviše m − 1 ključeva.', 'Uredi svih m ključeva. Srednji ide gore, a ostatak se dijeli na dva lista.'],
    steps: ['Dodavanjem ključa na odgovarajuće mjesto nastaje uređeni niz [' + numbers.join(', ') + '].',
      'Ima ' + m + ' ključeva, više od dopuštenih ' + (m - 1) + '. Srednji ključ ' + numbers[middle] + ' postaje novi korijen.',
      'Lijevi list dobiva [' + numbers.slice(0, middle).join(', ') + '], a desni [' + numbers.slice(middle + 1).join(', ') + ']. Lijevi sadrži ' + middle + ' ključeva.']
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
    return label + '(' + x + ', ' + y + '): predstavnici su ' + xp + ' i ' + yp + '. Postavi parent(' + yp + ') = ' + xp + '.';
  });
  const member = variant ? e : c;
  const path = [member];
  while (parent[path.at(-1)] !== path.at(-1)) path.push(parent[path.at(-1)]);
  const root = path.at(-1);
  return {
    prompt: 'Izvedi zadane operacije nad disjunktivnim skupovima. Union(x,y) postavlja parent(yRep) = xRep bez komprimiranja. Na kraju izvedi PC-Find-Set(' + member + '). Koji je predstavnik i kojim se objektima promijeni pokazivač?',
    given: '<pre>Make-Set za ' + [a, b, c, d, e, f].sort().join(', ') + '\n' + operations.map(([op, x, y]) => op + '(' + x + ', ' + y + ')').join('\n') + '</pre>',
    fields: [single('Predstavnik skupa', root, [a, b, c, d, e, f].filter(i => i !== root).slice(0, 3), rng),
      multi('Objekti kojima se vrijednost parent mijenja', [a, b, c, d, e, f].sort().map(x => [x, path.includes(x) && parent[x] !== root]))],
    hints: ['Make-Set(x) na početku postavlja parent(x) = x. U Union-u najprije potraži oba predstavnika.', 'PC-Find-Set preusmjerava čvorišta na putu. Onome tko već pokazuje na korijen vrijednost ostaje ista.'],
    steps: [...rows, 'PC-Find-Set slijedi ' + path.join(' → ') + ' i vraća ' + root + '. Na ' + root + ' počinju izravno pokazivati ' + path.slice(0, -2).join(', ') + '.']
  };
}

export function kruskal(vertices, edges) {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  const component = Object.fromEntries(vertices.map(v => [v, v]));
  const chosen = [];
  const explain = sorted.map(edge => {
    const [a, b, w] = edge;
    if (component[a] === component[b]) return a + '–' + b + ' (' + w + ') preskoči jer su već u istoj komponenti.';
    chosen.push(edge);
    const from = component[b];
    for (const v of vertices) if (component[v] === from) component[v] = component[a];
    return a + '–' + b + ' (' + w + ') dodaj i ujedini komponente.';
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
    prompt: 'Kruskalovim algoritmom odredi lukove minimalnog razapetog stabla (MST) i ukupnu težinu. Graf je neusmjeren.',
    given: table(['Luk', 'w'], shuffle(edges, rng).map(([a,b,w]) => [a + '–' + b, w]), 'Težine lukova'),
    fields: [numeric('Ukupna težina w(T)', total), multi('Lukovi u MST-u', edges.map(edge => [edge[0] + '–' + edge[1], chosen.includes(edge)]))],
    hints: ['Svako čvorište kreće kao samostalan skup. Lukove sortiraj uzlazno po w.', 'Luk dodaj samo ako su predstavnici njegovih krajeva različiti.'],
    steps: ['Sortirani lukovi: ' + sorted.map(([a, b, w]) => a + '–' + b + ' (' + w + ')').join(', ') + '.', ...explain,
      'MST sadrži ' + chosen.length + ' lukova. ' + math('w(T) = ' + chosen.map(x => x[2]).join(' + ') + ' = ' + total) + '.']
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
    bfsSteps.push(v + ' dodaje ' + (next.join(', ') || '∅'));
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
    prompt: 'Odredi redoslijed prvog posjeta iz čvorišta ' + start + ' za rekurzivni DFS i za BFS. U oba slučaja susjede razmatraj abecedno. Kod BFS-a označi čvorište pri stavljanju u red.',
    given: table(['Čvorište', 'Susjedi'], nodes.map(v => [v, sequence(adj[v])]), 'Neusmjereni graf kao lista susjedstava'),
    fields: [field('DFS', dfs, bfs), field('BFS', bfs, dfs)],
    hints: ['Rekurzivni DFS ide do kraja jedne grane prije povratka.', 'BFS uzima sljedeće čvorište s početka reda i na kraj dodaje njegove još neoznačene susjede.'],
    steps: ['Označi ' + start + ' čim započne obilazak.',
      'Za DFS u svakom čvorištu rekurzivno nastavi kroz prvog još neoznačenog susjeda. Redoslijed prvih posjeta: <strong>' + sequence(dfs) + '</strong>.',
      'Za BFS kreni s redom [' + start + ']. Dodavanja pri obradama: ' + bfsSteps.join(' · ') + '. Redoslijed prvih posjeta: <strong>' + sequence(bfs) + '</strong>.']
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
    steps.push('Izvadi ' + v + ' s dist = ' + dist[v] + '. ' + (change.length ? change.join(' · ') + '.' : 'Nema ažuriranja.'));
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
    prompt: 'Dijkstrinim algoritmom odredi dist(' + t + ') i pred(' + t + ') od izvora ' + s + '. Izjednačenja pri vađenju riješi abecedno. Pri jednakom trošku zadrži starog prethodnika.',
    given: table(['Luk', 'w'], shuffle(edges, rng).map(([from, to, w]) => [from + ' → ' + to, w]), 'Usmjereni težinski graf'),
    fields: [numeric('dist(' + t + ') od izvora ' + s, dist[t]), single('pred(' + t + ') u stablu najkraćih puteva', pred[t], nodes.filter(v => v !== t && v !== pred[t]), rng)],
    hints: ['Počni s dist(s) = 0 i dist(v) = ∞ za svako ostalo čvorište.', 'Izvadi čvorište najmanje udaljenosti. Opusti luk (u,v) ako dist(u) + w(u,v) &lt; dist(v).'],
    steps: ['Postavi dist(' + s + ') = 0, ostale udaljenosti na ∞ i sve prethodnike na NULL.', ...steps,
      'Prati pred od ' + t + ' unatrag i okreni poredak. Put je <strong>' + path.join(' → ') + '</strong>, ukupne težine ' + dist[t] + '.']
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
    prompt: 'Provjeri predstavlja li zadani ulaz dokaz ispunjivosti kruga. Izračunaj međuvrijednost x i izlaz y. Koristi 0 za laž i 1 za istinu.',
    given: math('x = (' + al + ' ' + left.name + ' ' + bl + '), &nbsp; y = (x ' + right.name + ' ' + cl + ')') + '<p>Ulaz: ' + [a,b,c].map((v,i) => v + ' = ' + values[i]).join(', ') + '.</p>',
    fields: [single('Vrijednost x', String(mid), [String(1-mid)], rng), single('Je li ovaj ulaz dokaz ispunjivosti?', out ? 'Da, y = 1' : 'Ne, y = 0', [out ? 'Ne, y = 0' : 'Da, y = 1'], rng)],
    hints: ['Najprije primijeni negacije na ulazne varijable gdje treba.', 'Izračunaj x prije y. Svjedok ispunjivosti mora dati istinit izlaz.'],
    steps: ['Nakon negacija vrijedi ' + [al,bl,cl].map((v,i) => v + ' = ' + [av,bv,cv][i]).join(', ') + '.',
      'Uvrsti u prva vrata: ' + math('x = ' + av + ' ' + left.name + ' ' + bv + ' = ' + mid) + '.',
      'Izlaz je ' + math('y = ' + mid + ' ' + right.name + ' ' + cv + ' = ' + out) + '. ' + (out ? 'Dobiven je dokaz ispunjivosti.' : 'Ovaj ulaz nije dokaz ispunjivosti. Za zaključak o krugu provjeri i ostale ulaze.')]
  };
}

function reduction(rng) {
  const [u,v] = shuffle(['a','b','c','d','e','f'],rng).slice(0,2);
  const [x,y] = shuffle(['x','y','z'],rng).slice(0,2);
  const g = pick(rng,boolOperations);
  const not = rng() < 0.5;
  const wire = not ? '¬' + x : '(' + x + ' ∨ ' + u + ')';
  const other = not ? '(' + x + ' ∧ ' + v + ')' : '¬' + x;
  const gate = (g === boolOperations[0] ? 'I (' : 'ILI (') + u + ', ' + v + ')';
  const flip = g === boolOperations[0] ? '∨' : '∧';
  const term = (op, out = y) => '(' + x + ' = (' + u + ' ' + op + ' ' + v + ')) ∧ (' + out + ' = ' + wire + ') ∧ ' + y;
  return {
    prompt: 'Reduciraj ispunjivost zadanog kruga na SAT postupkom sa slajdova. Koja formula veže vrata i zahtijeva istinit izlaz kruga?',
    given: '<p>Prva vrata su ' + gate + ' s izlazom ' + math(x) + '. Druga daju ' + math(y + ' = ' + wire) + '. Izlaz kruga je ' + math(y) + '.</p>',
    fields: [single('Formula koja opisuje ispunjivost kruga', term(g.name), [
      term(flip),
      '(' + x + ' = (' + u + ' ' + g.name + ' ' + v + ')) ∧ (' + y + ' = ' + other + ') ∧ ' + y,
      '(' + x + ' = (' + u + ' ' + g.name + ' ' + v + ')) ∧ (' + y + ' = ' + wire + ') ∧ ¬' + y
    ],rng)],
    hints: ['Dodijeli po jednu međuvarijablu izlazu svakih vrata.', 'Jednakosti za vrata poveži konjunkcijom pa dodaj izlaznu varijablu kao zaseban uvjet.'],
    steps: ['Prva vrata zapisuju se kao ' + math(x + ' = (' + u + ' ' + g.name + ' ' + v + ')') + '.',
      'Druga vrata daju ' + math(y + ' = ' + wire) + '. Jednakost osigurava da međuvarijabla ima točno vrijednost izlaza svojih vrata.',
      'Konjunkciji dodaj uvjet ' + math(y) + ' da izlaz bude 1. Cijela formula glasi ' + math(term(g.name)) + '.']
  };
}

export const laterTypes = [
  ['chained-hash', 'P07', 'Ulančani hash', 'sl. 13–19', chainedHash],
  ['skip-list', 'P07', 'Preskočna lista', 'sl. 22–31', skipList],
  ['tree-traversal', 'P08', 'Obilazak uređenog stabla', 'sl. 8–11', traversal],
  ['red-black', 'P08', 'Dodavanje u crveno-crno stablo', 'sl. 20–27', redBlack],
  ['splay', 'P09', 'Samopodešavanje stabla', 'sl. 13–18', splay],
  ['b-tree', 'P09', 'Dodavanje u B-stablo', 'sl. 34–42', bTree],
  ['disjoint', 'P10', 'Disjunktivni skupovi', 'sl. 12–13, 33–35', disjoint],
  ['mst', 'P10', 'Kruskalov algoritam', 'sl. 49, 59–64', mst],
  ['graph-traversal', 'P11', 'Obilazak grafa DFS i BFS', 'sl. 6–18', graphTraversal],
  ['shortest', 'P11', 'Dijkstrin algoritam', 'sl. 31–42', shortest],
  ['sat', 'P12', 'Provjera ispunjivosti kruga', 'sl. 6–11', sat],
  ['reduction', 'P12', 'Redukcija kruga na SAT', 'sl. 26–32', reduction]
];
