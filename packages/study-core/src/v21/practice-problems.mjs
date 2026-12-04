import { int, numeric, number, pick, single, table } from './problem-format.mjs';
import { equation, fraction, notation, power, subscript, sum } from './math-html.mjs';
import { pathsToNull, redBlackTrace } from './red-black-tree.mjs';

function boundingPolynomial(rng) {
  const [a, b, c] = [int(rng, 2, 8), int(rng, 1, 8), int(rng, 1, 5)];
  const upper = a + b + c;
  const squared = power('n', 2);
  return {
    prompt: 'Za n ≥ 1 pronađi najveći c₁ i najmanji c₂ koji vrijede u dokazu Θ(n²).',
    given: equation(subscript('c', 1), squared, '≤ f(n) = ' + a, squared, ' + ' + b + 'n + ' + c, ' ≤ ', subscript('c', 2), squared),
    fields: [numeric('Najveći c₁', a), numeric('Najmanji c₂', upper)],
    hints: ['Podijeli cijelu nejednakost s n².', 'Za najmanju gornju granicu uvrsti n = 1. Za najveću donju granicu promatraj n → ∞.'],
    steps: [
      'Podijeli izraz s n².' + equation(fraction('f(n)', squared), '= ' + a + ' +', fraction(b, 'n'), '+', fraction(c, squared)),
      'Oba razlomka su pozitivna i teže nuli. Omjer je iznad ' + a + ' i može mu se proizvoljno približiti. Zato c₁ = ' + a + '.',
      'Omjer je najveći kada n = 1. Dobivaš c₂ = ' + a + ' + ' + b + ' + ' + c + ' = ' + upper + '.'
    ]
  };
}

function exactRecurrence(rng) {
  const base = int(rng, 1, 6), work = int(rng, 2, 7), depth = int(rng, 2, 5);
  const n = 2 ** depth;
  const total = n * base + (n - 1) * work;
  return {
    prompt: 'Izračunaj ukupni trošak T(' + n + ') i doprinos baznih slučajeva. Pretpostavi n potenciju broja 2.',
    given: equation('T(1) = ' + base + ', T(n) = 2T(', fraction('n', 2), ') + ' + work),
    fields: [numeric('Ukupni trošak T(' + n + ')', total), numeric('Bazni trošak svih listova', n * base)],
    hints: ['Listovi su na dubini log₂ n.', 'Puno binarno stablo s n listova ima n−1 unutarnjih čvorišta.'],
    steps: [
      'Na dubini ' + depth + ' argument je 1. Ima ' + n + ' listova, svaki s troškom ' + base + '.',
      'Unutarnjih čvorišta ima ' + (n - 1) + '. Svako pridonosi ' + work + '.',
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
    prompt: 'Razvij rekurziju u sumu i izračunaj T(' + last + '). Odredi prvi indeks sume.',
    given: equation('T(' + baseIndex + ') = ' + start + ', T(n) = T(n−1) + ' + multiplier + 'n, n > ' + baseIndex),
    fields: [numeric('Donja granica sume', baseIndex + 1), numeric('T(' + last + ')', answer)],
    hints: ['Baznu vrijednost ostavljaš izvan sume.', 'Za aritmetički niz pomnoži broj članova sa sredinom prvog i zadnjeg.'],
    steps: [
      'Posljednji rekurzivni poziv s dodatkom ima argument ' + (baseIndex + 1) + '. Iz njega ostaje zadana baza.',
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
    prompt: 'Izaberi optimalno zagrađivanje i izračunaj njegov broj skalarnih množenja.',
    given: table(['Matrica', 'Dimenzije'], sizes.slice(0, -1).map((value, i) => ['A' + (i + 1), value + ' × ' + sizes[i + 1]]), 'Lanac matrica'),
    fields: [single('Optimalno zagrađivanje', choices[Number(right < left)], [choices[Number(left < right)]], rng), numeric('Najmanji broj množenja', Math.min(left, right))],
    hints: ['Množenje p × q s q × r daje p × r uz cijenu p·q·r.', 'Izračunaj trošak za obje pozicije zagrade.'],
    steps: [
      'Ako prvo množiš A₁A₂, dobivaš matricu dimenzija ' + a + ' × ' + c + '.' + equation(a + '·' + b + '·' + c + ' + ' + a + '·' + c + '·' + d + ' = ' + left),
      'Ako prvo množiš A₂A₃, dobivaš matricu dimenzija ' + b + ' × ' + d + '.' + equation(b + '·' + c + '·' + d + ' + ' + a + '·' + b + '·' + d + ' = ' + right),
      'Oba načina daju istu matricu. Uzmi manji trošak, ' + Math.min(left, right) + '.'
    ]
  };
}

function fractionalKnapsack(rng) {
  const [w1, w2, w3] = [int(rng, 2, 7), int(rng, 4, 9), int(rng, 3, 8)];
  const leftover = int(rng, 1, w2 - 1);
  const best = int(rng, 7, 10), middle = int(rng, 4, 6), low = int(rng, 1, 3);
  const value = w1 * best + leftover * middle;
  return {
    prompt: 'Ruksak ima kapacitet ' + (w1 + leftover) + '. Predmete smiješ dijeliti. Odredi najveću vrijednost i dio predmeta C koji uzimaš.',
    given: table(['Predmet', 'Masa', 'Vrijednost'], [['A', w3, w3 * low], ['B', w1, w1 * best], ['C', w2, w2 * middle]], 'Dostupni predmeti'),
    fields: [numeric('Najveća vrijednost', value), numeric('Dio predmeta C, od 0 do 1', leftover / w2, true)],
    hints: ['Poredaj predmete po vrijednosti po jedinici mase.', 'Kad dođeš do C, uzmi samo masu koja stane.'],
    steps: [
      'Izračunaj omjere pa poredaj B, C, A.' + equation(fraction(w1 * best, w1), '= ' + best + ', ', fraction(w2 * middle, w2), '= ' + middle + ', ', fraction(w3 * low, w3), '= ' + low),
      'Uzmi cijeli B. Preostaje ' + leftover + ' jedinica mase, pa uzimaš ' + notation(fraction(leftover, w2)) + ' predmeta C.',
      equation(w1 * best, '+', fraction(leftover, w2), '·' + w2 * middle + ' = ' + w1 * best + ' + ' + leftover * middle + ' = ' + value)
    ]
  };
}

function counterFlips(rng) {
  const n = int(rng, 16, 63), bit = int(rng, 1, 4);
  const counts = Array.from({ length: 6 }, (_, index) => Math.floor(n / 2 ** index)).filter(Boolean);
  const total = counts.reduce((a, b) => a + b, 0);
  return {
    prompt: 'Binarni brojač od 6 bitova kreće od nule. Izvedi ' + n + ' inkremenata. Koliko se puta promijeni bit ' + bit + ' i koliko je svih promjena zajedno? Krajnji desni bit ima indeks 0.',
    fields: [numeric('Promjena bita ' + bit, counts[bit]), numeric('Sve promjene bitova', total)],
    hints: ['Bit s indeksom i promijeni se pri svakom 2ⁱ-tom inkrementu.', 'Zbroji brojeve promjena. Bit koji se nikad ne mijenja doprinosi 0.'],
    steps: [
      'Za bit i broj punih blokova duljine ' + notation(power(2, 'i')) + ' daje broj promjena.',
      equation('⌊', fraction(n, power(2, bit)), '⌋ = ' + counts[bit]),
      'Zbroji promjene bitova od najnižega naviše.' + equation(counts.join(' + ') + ' = ' + total)
    ]
  };
}

function highestLevel(rng) {
  const [a, b] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
  const level = int(rng, 2, 5);
  const p = a / b;
  const numerator = a ** (level - 1), denominator = b ** (level - 1);
  return {
    prompt: 'Osnovna lista je L₁. Za neovisne pokušaje promocije izračunaj vjerojatnost da ključ dosegne L' + level + ' i vjerojatnost da je to njegova najviša lista.',
    given: equation('p = ', fraction(a, b)),
    fields: [numeric('Vjerojatnost da dosegne L' + level, p ** (level - 1), true),
      numeric('Vjerojatnost da je L' + level + ' najviša', p ** (level - 1) * (1 - p), true)],
    hints: ['Polaziš s razine L₁ prije prvog pokušaja.', 'Za najvišu listu, sljedeći pokušaj mora završiti neuspjehom.'],
    steps: [
      'Do L' + level + ' treba ' + (level - 1) + ' uzastopnih uspjeha.',
      equation(power(['(', fraction(a, b), ')'], level - 1), '=', fraction(numerator, denominator)),
      'Za točno tu najvišu listu treba još jedan neuspjeh.' + equation(fraction(numerator, denominator), '·', fraction(b - a, b), '=', fraction(numerator * (b - a), denominator * b))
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
    rows.push([node.key, node.color === 'black' ? 'Crna' : 'Crvena', node.left.key ?? 'NULL', node.right.key ?? 'NULL']);
    visit(node.left);
    visit(node.right);
  }
  visit(tree);
  return {
    prompt: 'Dopuni implicitne NULL listove i odredi njihov broj i crnu visinu korijena ' + tree.key + '.',
    given: table(['Ključ', 'Boja', 'Lijevo', 'Desno'], rows, 'Čvorišta crveno-crnog stabla'),
    fields: [numeric('Broj NULL listova', paths.length), numeric('Crna visina korijena', paths[0].count)],
    hints: ['Svako nedostajuće dijete posebno je mjesto za jedan NULL list.', 'Za crnu visinu broj crne poslije korijena, uključujući završni NULL.'],
    steps: [
      'Imaš ' + 2 * size + ' mjesta za djecu, od čega ' + (size - 1) + ' vode do čvorišta s ključem. Ostaje ' + paths.length + ' NULL listova.',
      ...paths.map(({ nodes, count }) => nodes.map(node => node.key === null ? 'NULL' : node.key + (node.color === 'black' ? ' (crn)' : ' (crven)')).join(' → ')
        + '. Bez korijena ovaj put ima ' + count + ' crnih čvorišta.'),
      'Broj crnih čvorišta jednak je na svim tim putovima, stoga je bh(' + tree.key + ') = ' + paths[0].count + '.'
    ]
  };
}

function bTreeCapacity(rng) {
  const m = pick(rng, [3, 5, 7, 9]), h = int(rng, 1, 3);
  const capacity = m ** (h + 1) - 1;
  return {
    prompt: 'B-stablo reda ' + m + ' ima visinu ' + h + '. Korijen je na dubini 0. Koliko najviše ključeva stane i koliko je tada listova?',
    fields: [numeric('Maksimalan broj ključeva', capacity), numeric('Broj listova pri tom maksimumu', m ** h)],
    hints: ['Na dubini i imaš najviše mⁱ čvorišta.', 'U svakom punom čvorištu je m−1 ključeva.'],
    steps: [
      'Puno stablo ima na dubinama od 0 do ' + h + ' redom ' + Array.from({ length: h + 1 }, (_, i) => m ** i).join(', ') + ' čvorišta. Broj listova čitaš s posljednje dubine.',
      equation((m - 1) + '·', sum('i=0', h), power(m, 'i'), '=', power(m, h + 1), '−1 = ' + capacity)
    ]
  };
}

function safeCut(rng) {
  const [ab, bc, cd] = [int(rng, 1, 5), int(rng, 2, 7), int(rng, 1, 5)];
  const ac = bc + int(rng, 1, 6), bd = bc + int(rng, 1, 5);
  return {
    prompt: 'Odabrani su AB i CD. Odredi lagani luk preko reza S = {A,B} i ukupnu težinu dobivenog razapetog stabla.',
    given: table(['Luk', 'Težina'], [['AB', ab], ['AC', ac], ['BC', bc], ['BD', bd], ['CD', cd]], 'Neusmjereni graf'),
    fields: [single('Lagani luk preko reza', 'BC', ['AB', 'AC', 'BD', 'CD'], rng), numeric('Ukupna težina stabla nakon dodavanja', ab + cd + bc)],
    hints: ['Luk prelazi rez ako ima točno jedan kraj u S.', 'Za ukupnu težinu zbroji sva tri odabrana luka.'],
    steps: [
      'AB ostaje cijeli u S, a CD u drugom dijelu. Rez uvažava {AB, CD}.',
      'Rez prelaze AC, BC i BD. Među njihovim težinama ' + ac + ', ' + bc + ' i ' + bd + ' najmanja je težina BC.',
      equation('w(AB)+w(CD)+w(BC)=' + ab + ' + ' + cd + ' + ' + bc + ' = ' + (ab + cd + bc))
    ]
  };
}

function bellmanFord(rng) {
  const a = int(rng, 5, 12), drop = int(rng, 2, 5), direct = a + int(rng, 1, 6);
  return {
    prompt: 'Pokreni Bellman–Ford iz A. U svakom prolazu opusti lukove po zadanom redoslijedu i odmah primijeni promjenu. Odredi dist(C) nakon prvog i nakon drugog prolaza.',
    given: table(['Luk', 'Težina'], [['B → C', '−' + drop], ['A → C', direct], ['A → B', a]], 'Redoslijed opuštanja lukova'),
    fields: [numeric('dist(C) nakon 1. prolaza', direct), numeric('dist(C) nakon 2. prolaza', a - drop)],
    hints: ['Isprva je dist(A)=0, dok je dist(B)=dist(C)=∞.', 'Luk B → C dolazi prvi u oba prolaza.'],
    steps: [
      'U prvom prolazu B još nije dosegnut kad pogledaš B → C. A → C postavlja dist(C) = ' + direct + ', a A → B postavlja dist(B) = ' + a + '.',
      'U drugom prolazu B → C je napet.' + equation(a + ' − ' + drop + ' = ' + (a - drop) + ' < ' + direct),
      'Opuštanje postavlja pred(C) = B i dist(C) = ' + (a - drop) + '. Ostali lukovi više ne poboljšavaju udaljenosti.'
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
    prompt: 'Prebroji dodjele triju varijabli za koje je izlaz kruga 1. Koja vrijednost treće varijable može dati izlaz 1?',
    given: equation('izlaz = ' + middle + ' ∧ ' + finalTerm),
    fields: [numeric('Broj dodjela s izlazom 1', answer), single('Potrebna vrijednost varijable ' + c, required, [inverted ? '1' : '0'], rng)],
    hints: ['Završna konjunkcija traži oba ulaza jednaka 1.', 'Zatim prebroji samo parove vrijednosti prva dva ulaza.'],
    steps: [
      'Izlazno I traži ' + finalTerm + ' = 1, pa ' + c + ' mora biti ' + required + '.',
      usingAnd ? 'Prvo I daje 1 samo za par (1,1).' : 'Prvo ILI daje 1 za tri para (0,1), (1,0) i (1,1).',
      'Uz fiksnu treću varijablu traženi je broj dodjela ' + number(answer) + '.'
    ]
  };
}

export const practiceTypes = [
  ['polynomial-bounds', 'P01', 'Granice polinoma', 'sl. 21–39', boundingPolynomial],
  ['exact-recurrence', 'P02', 'Točan trošak rekurzivnog stabla', 'sl. 33–41', exactRecurrence],
  ['recurrence-sum', 'P03', 'Razvoj rekurzije u sumu', 'sl. 72–78', recurrenceSum],
  ['matrix-chain', 'P04', 'Zagrađivanje produkta matrica', 'sl. 55–81', matrixChain],
  ['fractional-knapsack', 'P05', 'Razlomački ruksak', 'sl. 48–57', fractionalKnapsack],
  ['counter-flips', 'P06', 'Agregatno brojanje promjena bitova', 'sl. 12–16', counterFlips],
  ['skip-highest', 'P07', 'Vjerojatnost dosezanja razine', 'sl. 27–42', highestLevel],
  ['rb-null-paths', 'P08', 'NULL listovi i crna visina', 'sl. 14–16', blackHeight],
  ['b-tree-capacity', 'P09', 'Kapacitet B-stabla', 'sl. 40–47', bTreeCapacity],
  ['safe-cut', 'P10', 'Lagan luk preko reza', 'sl. 77–85', safeCut],
  ['bellman-ford', 'P11', 'Opuštanje lukova u Bellman–Fordu', 'sl. 61–80', bellmanFord],
  ['circuit-count', 'P12', 'Brojanje dodjela s izlazom 1', 'sl. 4–36', circuitCount]
];
