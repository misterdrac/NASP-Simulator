import { seeded, pick, int, math, table, numeric, single, multi, number, shuffle } from './problem-format.mjs';
import { laterTypes } from './later-problems.mjs';
import { practiceTypes } from './practice-problems.mjs';
export { TARGET_SECONDS, shuffle, number } from './problem-format.mjs';

export const lectures = [
  ['P01', 'Asimptotska analiza'],
  ['P02', 'Rekurzija I'],
  ['P03', 'Rekurzija II'],
  ['P04', 'Dinamičko programiranje'],
  ['P05', 'Pohlepni pristup'],
  ['P06', 'Napredna analiza'],
  ['P07', 'Randomizirane strukture podataka'],
  ['P08', 'Stablo I'],
  ['P09', 'Stablo II'],
  ['P10', 'Graf I'],
  ['P11', 'Graf II'],
  ['P12', 'Uvod u računsku teoriju složenosti']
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
    fast: 'n / log₂ n → +∞ jer je recipročni omjer pozitivan i teži nuli',
    product: '(n · log₂ n) / ' + nPower + ' = log₂ n / n<sup>' + (k - 1) + '</sup> → 0 jer je za n ≥ 2 omeđen s log₂ n / n'
  };
  return {
    prompt: 'Označi sve istinite tvrdnje. Svaku provjeri omjerom <span class="math">f(n) / g(n)</span> za <span class="math">n → ∞</span>. Ako nijedna ne vrijedi, odaberi „Nijedna ponuđena opcija”.',
    fields: [multi('Asimptotske tvrdnje', items.map(x => [x.claim, x.correct]))],
    hints: ['U svakom iskazu podijeli lijevu funkciju argumentom asimptotske oznake.', 'Omjer 0 daje o i O, konačan pozitivan omjer daje Θ, O i Ω, a omjer +∞ daje ω i Ω.'],
    steps: items.map(x => math(x.claim) + ' — <strong>' + (x.correct ? 'točno' : 'netočno') + '.</strong> Omjer: ' + math(quotients[x.kind]) + '. Zato vrijede oznake ' + math(x.valid) + '.')
  };
}

function duplicate(rng) {
  const n = int(rng, 5, 12);
  const x = int(rng, 1, n);
  const total = n * (n + 1) / 2;
  const list = shuffle([...Array.from({ length: n }, (_, i) => i + 1), x], rng);
  return {
    variantKey: [n, x],
    prompt: 'Polje sadrži svaki broj od 1 do ' + n + ' jednom, a jedan broj dvaput. Pronađi redundantni broj sumiranjem u jednom prolazu i odredi dodatni prostor algoritma.',
    given: math('A = [' + list.join(', ') + ']'),
    fields: [numeric('Redundantni broj', x), single('Dodatni prostor', 'Θ(1)', ['Θ(log n)', 'Θ(n)', 'Θ(n²)'], rng)],
    hints: ['Zbroji sve vrijednosti u polju bez stvaranja novog polja.', 'Od zbroja odbij očekivani zbroj 1 + 2 + ⋯ + n = n(n + 1)/2.'],
    steps: ['Jednim prolazom dobijemo zbroj polja: ' + math(list.join(' + ') + ' = ' + (total + x)) + '.',
      'Bez duplikata zbroj iznosi ' + math(n + ' · ' + (n + 1) + ' / 2 = ' + total) + '.',
      'Redundantni broj je ' + math((total + x) + ' − ' + total + ' = ' + x) + '. Čuvamo konstantan broj varijabli, pa je dodatni prostor Θ(1).']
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
  const form = ratio < 1 ? 'R ≤ K < 1, uz K = R. Primijeni Θ(f(n)).'
    : ratio > 1 ? 'R ≥ K > 1, uz K = R. Primijeni Θ(n<sup>log<sub>b</sub> a</sup>).'
    : 'R = 1 točno. Primijeni Θ(f(n) · log<sub>b</sub> n).';
  return {
    prompt: 'Odredi tijesnu asimptotsku granicu temeljnim teoremom. Pretpostavi da je n potencija broja ' + b + ' i da je T(1) = 1.',
    given: math('T(n) = ' + a + 'T(n/' + b + ') + ' + f),
    fields: [numeric('Omjer a · f(n/b) / f(n)', ratio, true), single('Tijesna granica za T(n)', answer, options, rng)],
    hints: ['Iz rekurzije očitaj a, b i f(n).', 'Usporedi a · f(n/b) s f(n). U srednjem slučaju mora vrijediti točna jednakost.'],
    steps: ['Očitaj ' + math('a = ' + a + ', b = ' + b + ', f(n) = ' + f) + '.',
      'Jedna razina daje ' + math('a · f(n/b) = ' + a + ' · ' + k + ' · (n/' + b + ')' + (d === 2 ? '²' : '')) + '. Dijeljenjem s ' + math(f) + ' dobiješ ' + math('R = ' + a + '/' + (b ** d) + ' = ' + number(ratio)) + '.',
      form + ' Uvrštavanjem dobiješ <strong>' + answer + '</strong>.']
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
    prompt: 'Rekurzivnim stablom izračunaj broj listova i točnu vrijednost T(' + n + ').',
    given: math('T(n) = ' + a + 'T(n/' + b + ') + n, &nbsp; T(1) = 1'),
    fields: [numeric('Broj listova', leafCount), numeric('T(' + n + ')', sum)],
    hints: ['Na razini i imaš a<sup>i</sup> čvorova veličine n/b<sup>i</sup>.', 'Listovi su na prvoj razini na kojoj veličina podproblema iznosi 1. Njihov je trošak 1 po listu.'],
    steps: ['Veličina podproblema je ' + math(n + '/' + b + '<sup>i</sup>') + '. Iz ' + math(n + '/' + b + '<sup>i</sup> = 1') + ' slijedi i = ' + levels + '.',
      'Broj listova je ' + math(a + '<sup>' + levels + '</sup> = ' + leafCount) + '.',
      'Na svakoj unutarnjoj razini trošak je ' + math(a + '<sup>i</sup> · (' + n + '/' + b + '<sup>i</sup>)') + '. Redom dobiješ ' + levelCosts.join(', ') + '.',
      'Zbroji unutarnje razine i listove: ' + math('T(' + n + ') = ' + [...levelCosts, leafCount].join(' + ') + ' = ' + sum) + '.']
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
    prompt: 'Iz pseudokoda odredi zatvoreni oblik metodom uništavača. Izračunaj konstante u obliku ' + math('T(n) = c₁·' + r + '<sup>n</sup> + c₂ + c₃·n') + '.',
    given: '<pre>F(n)\n  ako n = 0: vrati 0\n  ako n = 1: vrati ' + t1 + '\n  vrati ' + (r + 1) + '·F(n−1) − ' + r + '·F(n−2) + ' + b + '</pre>',
    fields: [numeric('c₁', a), numeric('c₂', -a), numeric('c₃', -k)],
    hints: ['Iz homogenog dijela napiši operator L² − (r + 1)L + r, gdje je r = ' + r + '.', 'Konstantni član uništava L − 1. Za tri konstante računaj i T(2) iz pseudokoda.'],
    steps: ['Pseudokod daje ' + math('T(n) = ' + (r + 1) + 'T(n−1) − ' + r + 'T(n−2) + ' + b) + '. Homogeni operator je ' + math('L² − ' + (r + 1) + 'L + ' + r + ' = (L−' + r + ')(L−1)') + '.',
      'Konstantni član ' + b + ' uništava L−1. Umnožak je ' + math('(L−' + r + ')(L−1)²') + ', pa je oblik ' + math('c₁·' + r + '<sup>n</sup> + c₂ + c₃·n') + '.',
      'Iz T(0) = 0 proizlazi c₂ = −c₁. Iz T(1) = ' + t1 + ' dobiješ ' + math((r - 1) + 'c₁ + c₃ = ' + t1) + '.',
      'Iz rekurzije je ' + math('T(2) = ' + (r + 1) + '·' + t1 + ' − ' + r + '·0 + ' + b + ' = ' + t2) + ', pa je ' + math((r ** 2 - 1) + 'c₁ + 2c₃ = ' + t2) + '.',
      'Oduzmi dvostruku jednadžbu za T(1): ' + math((r - 1) ** 2 + 'c₁ = ' + (t2 - 2 * t1)) + '. Zato su ' + math('c₁ = ' + a + ', c₂ = −' + a + ', c₃ = −' + k) + ', odnosno ' + math('T(n) = ' + a + '·' + r + '<sup>n</sup> − ' + a + ' − ' + k + 'n') + '.']
  };
}

function substitution(rng) {
  const b = int(rng, 2, 5);
  const k = int(rng, 2, 7);
  const v = int(rng, 1, 6);
  return {
    prompt: 'Riješi rekurziju transformacijom varijable i uništavačem. Za n = ' + b + '<sup>i</sup> nađi A i B u obliku ' + math('T(n) = (A · log<sub>' + b + '</sub> n + B) · n') + '.',
    given: math('T(n) = ' + b + 'T(n/' + b + ') + ' + k + 'n, &nbsp; T(1) = ' + v),
    fields: [numeric('A', k), numeric('B', v)],
    hints: ['Uvedi n = ' + b + '<sup>i</sup> i t(i) = T(' + b + '<sup>i</sup>).', 'Homogeni dio i član ' + k + '·' + b + '<sup>i</sup> imaju isti faktor L−' + b + '.'],
    steps: ['Iz ' + math('n = ' + b + '<sup>i</sup>') + ' slijedi ' + math('n/' + b + ' = ' + b + '<sup>i−1</sup>') + ', pa ' + math('t(i) = ' + b + 't(i−1) + ' + k + '·' + b + '<sup>i</sup>') + '.',
      'Oba faktora su L−' + b + ', zato iz ' + math('(L−' + b + ')²') + ' dobiješ ' + math('t(i) = (Ai + B) · ' + b + '<sup>i</sup>') + '.',
      'Iz ' + math('t(0) = T(1) = ' + v) + ' dobiješ B = ' + v + '. Rekurzija daje ' + math('t(1) = ' + b + '·' + v + ' + ' + k + '·' + b + ' = ' + b * (v + k)) + '. Podijeli jednadžbu ' + math(b + '(A + ' + v + ') = ' + b * (v + k)) + ' s ' + b + ', pa je A = ' + k + '.',
      'Uvrsti ' + math('i = log<sub>' + b + '</sub> n') + ' i ' + math(b + '<sup>i</sup> = n') + ': ' + math('T(n) = (' + k + ' · log<sub>' + b + '</sub> n + ' + v + ') · n') + '.']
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
  const grid = table([name + '(i,j)', '∅', ...B], d.map((row, i) => [i ? A[i - 1] : '∅', ...row]), 'Tablica prefiksa · retci za ' + (edit ? 'A' : 'X') + ', stupci za ' + (edit ? 'B' : 'Y'));
  const baseCell = Number(A[0] !== B[0]);
  const sample = edit ? 'E(1,1) = min(2, 2, ' + baseCell + ') = ' + d[1][1]
    : 'c(1,1) = ' + (baseCell ? 'max(0, 0)' : 'c(0,0) + 1') + ' = ' + d[1][1];
  return edit ? {
    variantKey: [a, b],
    prompt: 'Izračunaj udaljenost uređivanja i duljinu jednog optimalnog poravnanja. Zamjena, brisanje i dodavanje koštaju 1, a podudaranje 0. Pri rekonstrukciji daj prednost dijagonali, zatim gore pa lijevo. Odredi i vremensku složenost algoritma za stringove duljina m i n.',
    given: math('A = ' + A + ', &nbsp; B = ' + B),
    fields: [numeric('Udaljenost uređivanja E(m,n)', distance), numeric('Duljina poravnanja (stupci)', t.top.length), single('Vremenska složenost', 'Θ(mn)', ['Θ(m+n)', 'Θ(min(m,n))', 'Θ(m log₂ n)'], rng)],
    hints: ['Za prazne prefikse upiši E(i,0) = i i E(0,j) = j.', 'U svakoj ćeliji usporedi put odozgo, slijeva i dijagonalno. Pri povratku svaki potez dodaje jedan stupac, čak i kad se znakovi podudaraju.'],
    steps: ['Postavi rubove ' + math('E(i,0) = i, E(0,j) = j') + '. Ako su znakovi različiti, I = 1. Inače je I = 0.',
      'Popuni tablicu redom formulom ' + math('E(i,j) = min{E(i−1,j)+1, E(i,j−1)+1, E(i−1,j−1)+I}') + '. Primjer: ' + math(sample) + '.' + grid,
      'Udaljenost je ' + math('E(' + m + ',' + n + ') = ' + distance) + '. Od završne ćelije, odabranim redoslijedom, prati ' + math(t.path.join(' → ')) + '.',
      'Okreni prikupljene stupce. Dobiješ <code>' + t.top + ' / ' + t.bottom + '</code>. Broj stupaca je <strong>' + t.top.length + '</strong>.',
      'Za m·n unutarnjih ćelija računamo tri kandidata po ćeliji. Zato je vrijeme <strong>Θ(mn)</strong>.']
  } : {
    variantKey: [a, b],
    prompt: 'Dinamičkim programiranjem odredi duljinu najduljeg zajedničkog podniza (NZP) i vremensku složenost tabličnog algoritma za stringove duljina m i n.',
    given: math('X = ' + A + ', &nbsp; Y = ' + B),
    fields: [numeric('Duljina NZP, c(m,n)', distance), single('Vremenska složenost', 'Θ(mn)', ['Θ(m+n)', 'Θ(min(m,n))', 'Θ(m log₂ n)'], rng)],
    hints: ['Vrijednost c(i,j) odnosi se na prefikse duljina i i j. Rubovi su 0.', 'Za jednake znakove podigni dijagonalnu vrijednost za 1. Inače uzmi veći od gornjeg i lijevog susjeda.'],
    steps: ['Zapiši nule u početni red i stupac. Za jednake znakove koristi ' + math('c(i−1,j−1) + 1') + ', za različite ' + math('max{c(i−1,j), c(i,j−1)}') + '.',
      'Primjer izračuna: ' + math(sample) + '.' + grid,
      'Iz završne ćelije očitaj ' + math('c(' + m + ',' + n + ') = ' + distance) + '. Primjer NZP je <code>' + t.top + '</code>.',
      'Ispunjavaš m·n unutarnjih ćelija, svaku u konstantnom vremenu. Zato je vrijeme <strong>Θ(mn)</strong>.']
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
      ? 'Datoteka koristi znakove s ASCII oznakama od ' + start + ' do ' + (start + n - 1) + ' uključivo. Svaki ima jednaku frekvenciju (' + multiplier + ' pojavljivanja) i izvorno zauzima 8 bitova. ' + (shrink ? 'Za koliko se posto smanjuje veličina sadržaja' : 'Koliki postotak izvorne veličine zauzima sadržaj') + ' nakon Huffmanova kodiranja? Zanemari zapis stabla i dopunu do punog bajta.'
      : 'Iz zadanih frekvencija izračunaj koliko bitova zauzima sadržaj kodiran Huffmanovim kodom. Izvorno svaki znak zauzima 8 bitova. Odredi i postotak izvorne veličine. Zanemari zapis stabla i dopunu do punog bajta.',
    given: equal ? '' : table(['Znak', ...weights.map((_, i) => String.fromCharCode(65 + i))], [['fᵢ', ...weights]], 'Frekvencije znakova'),
    fields: equal ? [numeric(shrink ? 'Smanjenje (%)' : 'Udio izvorne veličine (%)', shrink ? 100 - percent : percent, true)]
      : [numeric('Kompresirani sadržaj (bitovi)', cost), numeric('Udio izvorne veličine (%)', percent, true)],
    hints: ['U svakom koraku uzmi dvije najmanje težine i vrati njihov zbroj u prioritetni red.', 'C = Σ fᵢδᵢ. Isti C dobiješ zbrajanjem svih težina spajanja. Za postotak podijeli s izvornim brojem bitova.'],
    steps: [(equal ? 'Broj različitih znakova je ' + math((start + n - 1) + ' − ' + start + ' + 1 = ' + n) + '. ' : '') + 'Početne težine su ' + weights.join(', ') + '.',
      'Spoji dvije najmanje i vrati zbroj. Spajanja redom: ' + merges.map(([a, b, w]) => math(a + ' + ' + b + ' = ' + w)).join('; ') + '.',
      'Zbroj težina spajanja daje ' + math('C = ' + merges.map(([, , w]) => w).join(' + ') + ' = ' + cost) + ' bitova. Izvorno je ' + math((size / 8) + ' · 8 = ' + size) + ' bitova.',
      'Udio je ' + math(cost + ' / ' + size + ' · 100% ≈ ' + number(percent) + '%') + '.' + (shrink ? ' Smanjenje je <strong>' + number(100 - percent) + '%</strong> jer od 100% oduzimamo taj udio.' : '')]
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
    if (start < last) return id + ': ' + math(start + ' &lt; ' + last) + ', preskoči.';
    const why = last === -Infinity ? 'najranije završava' : math(start + ' ≥ ' + last);
    selected.push(id);
    last = end;
    return id + ': ' + why + ', odaberi (f = ' + end + ').';
  });
  return {
    variantKey: [short, gap, long, ...ids],
    prompt: 'Odaberi najveći broj kompatibilnih aktivnosti. Početak točno u trenutku završetka prethodne aktivnosti je dopušten.',
    given: table(['Aktivnost', 'sᵢ', 'fᵢ'], shuffle(ts, rng), 'Vremena početka i završetka'),
    fields: [numeric('Najveći broj aktivnosti', selected.length), multi('Aktivnosti u rasporedu dobivenom izborom po najranijem završetku', [...ids].sort().map(id => [id, selected.includes(id)]))],
    hints: ['Prvo sortiraj aktivnosti po rastućem fᵢ.', 'Ako posljednja odabrana aktivnost završava u f, sljedeću prihvati kad je sᵢ ≥ f.'],
    steps: ['Poredak po završetku: ' + ordered.map(([id, , end]) => id + ' (' + end + ')').join(', ') + '.', ...steps,
      'Raspored je <strong>' + selected.join(', ') + '</strong>. Najraniji završetak ostavlja najviše prostora za sljedeće aktivnosti, pa se odabirom postiže najveći broj.']
  };
}

function dynamicTable(rng) {
  const n = int(rng, 5, 20);
  const copies = [];
  for (let size = 1; size < n; size *= 2) copies.push(size);
  const sum = copies.reduce((a, b) => a + b, 0);
  return {
    prompt: 'U početno praznu dinamičku tablicu dodaj ' + n + ' elemenata. Prvo dodavanje alocira jedno mjesto, a puna tablica udvostručuje T.size prije dodavanja. Jedno pisanje ili kopiranje stoji 1. Agregatnom metodom odredi stvarnu cijenu ovih dodavanja i tijesnu granicu za slijed od n dodavanja.',
    given: math('T.num = 0, &nbsp; T.size = 0'),
    fields: [numeric('Ukupna stvarna cijena za ' + n + ' dodavanja', n + sum), single('Tijesna granica za svih n dodavanja', 'Θ(n)', ['Θ(1)', 'Θ(n log₂ n)', 'Θ(n²)'], rng)],
    hints: ['Svaki INSERT uvijek plaća 1 za novi element.', 'Kopiranje se događa samo kad je T.num = T.size prije umetanja. Kopiraju se kapaciteti 1, 2, 4, … strogo manji od broja operacija.'],
    steps: ['Pisanje novih elemenata stoji ' + n + '.',
      'Kopiranje se događa pri dodavanjima ' + copies.map(x => x + 1).join(', ') + ' i stoji redom ' + copies.join(', ') + '.',
      'Zbroj kopiranja je ' + math(copies.join(' + ') + ' = ' + sum) + '. Ukupno je ' + math(n + ' + ' + sum + ' = ' + (n + sum)) + '.',
      'Za n dodavanja geometrijski zbroj kopiranja je manji od 2n. Ukupna cijena je barem n i manja od 3n, dakle <strong>Θ(n)</strong>. Po dodavanju je amortizirano Θ(1).']
  };
}

function stack(rng) {
  const s = int(rng, 1, 7);
  const k = int(rng, 1, 10);
  const removed = Math.min(s, k);
  return {
    prompt: 'Stog ima ' + s + ' elemenata. Izvršavamo MULTIPOP(S, ' + k + ') koji uklanja najviše ' + k + ' elemenata. Svako uklanjanje košta 1. Odredi stvarnu i amortiziranu cijenu operacije metodom potencijala.',
    given: math('Φ(S) = |S|'),
    fields: [numeric('Stvarna cijena cᵢ', removed), numeric('Amortizirana cijena aᵢ', 0)],
    hints: ['MULTIPOP uklanja min(k, |S|) elemenata.', 'Amortizirana cijena je aᵢ = cᵢ + Φᵢ − Φᵢ₋₁.'],
    steps: ['Uklanja se ' + math('min(' + k + ', ' + s + ') = ' + removed) + ' elemenata pa je cᵢ = ' + removed + '.',
      'Potencijal prije je ' + s + ', poslije ' + math(s + ' − ' + removed + ' = ' + (s - removed)) + '. Promjena je ' + math((s - removed) + ' − ' + s + ' = −' + removed) + '.',
      'Uvrsti u formulu: ' + math('aᵢ = cᵢ + Φᵢ − Φᵢ₋₁ = ' + removed + ' + (' + (s - removed) + ' − ' + s + ') = 0') + '.']
  };
}

export const types = [
  ['asymptotic', 'P01', 'Asimptotske tvrdnje', '§ P01.1–2', asymptotic],
  ['duplicate', 'P01', 'Redundantni broj', '§ P01.4', duplicate],
  ['master', 'P02', 'Temeljni teorem', '§ P02.3', master],
  ['tree', 'P02', 'Rekurzivno stablo', '§ P02.2', tree],
  ['annihilator', 'P03', 'Metoda uništavača', '§ P03.1–2', annihilator],
  ['substitution', 'P03', 'Transformacija varijable', '§ P03.4', substitution],
  ['alignment', 'P04', 'Poravnavanje stringova', '§ P04.2', rng => prefixProblem(rng, true)],
  ['lcs', 'P04', 'Najdulji zajednički podniz', '§ P04.3', rng => prefixProblem(rng, false)],
  ['huffman', 'P05', 'Huffmanov kod', '§ P05.2', huffman],
  ['activities', 'P05', 'Izbor aktivnosti', '§ P05.1', activities],
  ['dynamic-table', 'P06', 'Dinamička tablica', '§ P06.5', dynamicTable],
  ['stack', 'P06', 'Potencijal stoga', '§ P06.3', stack],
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
