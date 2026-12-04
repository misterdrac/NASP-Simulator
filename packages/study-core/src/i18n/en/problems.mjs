import { seeded, pick, int, math, table, numeric, single, multi, number, shuffle } from './problem-format.mjs';
import { laterTypes } from './later-problems.mjs';
import { practiceTypes } from './practice-problems.mjs';
export { TARGET_SECONDS, shuffle, number } from './problem-format.mjs';

export const lectures = [
  ['P01', 'Asymptotic analysis'],
  ['P02', 'Recursion I'],
  ['P03', 'Recursion II'],
  ['P04', 'Dynamic programming'],
  ['P05', 'Greedy approach'],
  ['P06', 'Advanced analysis'],
  ['P07', 'Randomized data structures'],
  ['P08', 'Tree I'],
  ['P09', 'Tree II'],
  ['P10', 'Graph I'],
  ['P11', 'Graph II'],
  ['P12', 'Introduction to computational complexity theory']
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
    fast: 'n / log₂ n → +∞ because the reciprocal ratio is positive and tends to zero',
    product: '(n · log₂ n) / ' + nPower + ' = log₂ n / n<sup>' + (k - 1) + '</sup> → 0 because for n ≥ 2 it is bounded by log₂ n / n'
  };
  return {
    prompt: 'Select all true statements. Check each one with the ratio <span class="math">f(n) / g(n)</span> for <span class="math">n → ∞</span>. If none holds, choose “None of the offered options”.',
    fields: [multi('Asymptotic claims', items.map(x => [x.claim, x.correct]))],
    hints: ['In each statement, divide the left function by the argument of the asymptotic notation.', 'A ratio of 0 gives o and O, a finite positive ratio gives Θ, O and Ω, and a ratio of +∞ gives ω and Ω.'],
    steps: items.map(x => math(x.claim) + ' — <strong>' + (x.correct ? 'true' : 'false') + '.</strong> Ratio: ' + math(quotients[x.kind]) + '. Hence the valid notations are ' + math(x.valid) + '.')
  };
}

function duplicate(rng) {
  const n = int(rng, 5, 12);
  const x = int(rng, 1, n);
  const total = n * (n + 1) / 2;
  const list = shuffle([...Array.from({ length: n }, (_, i) => i + 1), x], rng);
  return {
    variantKey: [n, x],
    prompt: 'The array contains every number from 1 to ' + n + ' once, and one number twice. Find the redundant number by summing in a single pass and determine the extra space of the algorithm.',
    given: math('A = [' + list.join(', ') + ']'),
    fields: [numeric('Redundant number', x), single('Extra space', 'Θ(1)', ['Θ(log n)', 'Θ(n)', 'Θ(n²)'], rng)],
    hints: ['Add up all values in the array without creating a new array.', 'Subtract the expected sum 1 + 2 + ⋯ + n = n(n + 1)/2 from the total.'],
    steps: ['One pass gives the array sum: ' + math(list.join(' + ') + ' = ' + (total + x)) + '.',
      'Without the duplicate the sum would be ' + math(n + ' · ' + (n + 1) + ' / 2 = ' + total) + '.',
      'The redundant number is ' + math((total + x) + ' − ' + total + ' = ' + x) + '. We store a constant number of variables, so the extra space is Θ(1).']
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
  const form = ratio < 1 ? 'R ≤ K < 1, with K = R. Apply Θ(f(n)).'
    : ratio > 1 ? 'R ≥ K > 1, with K = R. Apply Θ(n<sup>log<sub>b</sub> a</sup>).'
    : 'R = 1 exactly. Apply Θ(f(n) · log<sub>b</sub> n).';
  return {
    prompt: 'Determine the tight asymptotic bound using the master theorem. Assume n is a power of ' + b + ' and T(1) = 1.',
    given: math('T(n) = ' + a + 'T(n/' + b + ') + ' + f),
    fields: [numeric('Ratio a · f(n/b) / f(n)', ratio, true), single('Tight bound for T(n)', answer, options, rng)],
    hints: ['Read a, b and f(n) from the recurrence.', 'Compare a · f(n/b) with f(n). In the middle case the equality must hold exactly.'],
    steps: ['Read off ' + math('a = ' + a + ', b = ' + b + ', f(n) = ' + f) + '.',
      'One level gives ' + math('a · f(n/b) = ' + a + ' · ' + k + ' · (n/' + b + ')' + (d === 2 ? '²' : '')) + '. Dividing by ' + math(f) + ' gives ' + math('R = ' + a + '/' + (b ** d) + ' = ' + number(ratio)) + '.',
      form + ' Substituting gives <strong>' + answer + '</strong>.']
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
    prompt: 'Use the recursion tree to compute the number of leaves and the exact value of T(' + n + ').',
    given: math('T(n) = ' + a + 'T(n/' + b + ') + n, &nbsp; T(1) = 1'),
    fields: [numeric('Number of leaves', leafCount), numeric('T(' + n + ')', sum)],
    hints: ['At level i there are a<sup>i</sup> nodes of size n/b<sup>i</sup>.', 'The leaves are at the first level where the subproblem size is 1. Their cost is 1 per leaf.'],
    steps: ['The subproblem size is ' + math(n + '/' + b + '<sup>i</sup>') + '. From ' + math(n + '/' + b + '<sup>i</sup> = 1') + ' it follows that i = ' + levels + '.',
      'The number of leaves is ' + math(a + '<sup>' + levels + '</sup> = ' + leafCount) + '.',
      'On each internal level the cost is ' + math(a + '<sup>i</sup> · (' + n + '/' + b + '<sup>i</sup>)') + '. In order you get ' + levelCosts.join(', ') + '.',
      'Add up the internal levels and the leaves: ' + math('T(' + n + ') = ' + [...levelCosts, leafCount].join(' + ') + ' = ' + sum) + '.']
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
    prompt: 'From the pseudocode, determine the closed form using the annihilator method. Compute the constants in the form ' + math('T(n) = c₁·' + r + '<sup>n</sup> + c₂ + c₃·n') + '.',
    given: '<pre>F(n)\n  if n = 0: return 0\n  if n = 1: return ' + t1 + '\n  return ' + (r + 1) + '·F(n−1) − ' + r + '·F(n−2) + ' + b + '</pre>',
    fields: [numeric('c₁', a), numeric('c₂', -a), numeric('c₃', -k)],
    hints: ['From the homogeneous part write the operator L² − (r + 1)L + r, where r = ' + r + '.', 'The constant term is annihilated by L − 1. For three constants, also compute T(2) from the pseudocode.'],
    steps: ['The pseudocode gives ' + math('T(n) = ' + (r + 1) + 'T(n−1) − ' + r + 'T(n−2) + ' + b) + '. The homogeneous operator is ' + math('L² − ' + (r + 1) + 'L + ' + r + ' = (L−' + r + ')(L−1)') + '.',
      'The constant term ' + b + ' is annihilated by L−1. The product is ' + math('(L−' + r + ')(L−1)²') + ', so the form is ' + math('c₁·' + r + '<sup>n</sup> + c₂ + c₃·n') + '.',
      'From T(0) = 0 it follows that c₂ = −c₁. From T(1) = ' + t1 + ' you get ' + math((r - 1) + 'c₁ + c₃ = ' + t1) + '.',
      'From the recurrence, ' + math('T(2) = ' + (r + 1) + '·' + t1 + ' − ' + r + '·0 + ' + b + ' = ' + t2) + ', so ' + math((r ** 2 - 1) + 'c₁ + 2c₃ = ' + t2) + '.',
      'Subtract twice the equation for T(1): ' + math((r - 1) ** 2 + 'c₁ = ' + (t2 - 2 * t1)) + '. Therefore ' + math('c₁ = ' + a + ', c₂ = −' + a + ', c₃ = −' + k) + ', that is ' + math('T(n) = ' + a + '·' + r + '<sup>n</sup> − ' + a + ' − ' + k + 'n') + '.']
  };
}

function substitution(rng) {
  const b = int(rng, 2, 5);
  const k = int(rng, 2, 7);
  const v = int(rng, 1, 6);
  return {
    prompt: 'Solve the recurrence using a change of variable and an annihilator. For n = ' + b + '<sup>i</sup> find A and B in the form ' + math('T(n) = (A · log<sub>' + b + '</sub> n + B) · n') + '.',
    given: math('T(n) = ' + b + 'T(n/' + b + ') + ' + k + 'n, &nbsp; T(1) = ' + v),
    fields: [numeric('A', k), numeric('B', v)],
    hints: ['Introduce n = ' + b + '<sup>i</sup> and t(i) = T(' + b + '<sup>i</sup>).', 'The homogeneous part and the term ' + k + '·' + b + '<sup>i</sup> have the same factor L−' + b + '.'],
    steps: ['From ' + math('n = ' + b + '<sup>i</sup>') + ' it follows that ' + math('n/' + b + ' = ' + b + '<sup>i−1</sup>') + ', so ' + math('t(i) = ' + b + 't(i−1) + ' + k + '·' + b + '<sup>i</sup>') + '.',
      'Both factors are L−' + b + ', so from ' + math('(L−' + b + ')²') + ' you get ' + math('t(i) = (Ai + B) · ' + b + '<sup>i</sup>') + '.',
      'From ' + math('t(0) = T(1) = ' + v) + ' you get B = ' + v + '. The recurrence gives ' + math('t(1) = ' + b + '·' + v + ' + ' + k + '·' + b + ' = ' + b * (v + k)) + '. Divide the equation ' + math(b + '(A + ' + v + ') = ' + b * (v + k)) + ' by ' + b + ', so A = ' + k + '.',
      'Substitute ' + math('i = log<sub>' + b + '</sub> n') + ' and ' + math(b + '<sup>i</sup> = n') + ': ' + math('T(n) = (' + k + ' · log<sub>' + b + '</sub> n + ' + v + ') · n') + '.']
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
  const grid = table([name + '(i,j)', '∅', ...B], d.map((row, i) => [i ? A[i - 1] : '∅', ...row]), 'Prefix table · rows for ' + (edit ? 'A' : 'X') + ', columns for ' + (edit ? 'B' : 'Y'));
  const baseCell = Number(A[0] !== B[0]);
  const sample = edit ? 'E(1,1) = min(2, 2, ' + baseCell + ') = ' + d[1][1]
    : 'c(1,1) = ' + (baseCell ? 'max(0, 0)' : 'c(0,0) + 1') + ' = ' + d[1][1];
  return edit ? {
    variantKey: [a, b],
    prompt: 'Compute the edit distance and the length of one optimal alignment. Substitution, deletion and insertion cost 1, and a match costs 0. When reconstructing, prefer the diagonal, then up, then left. Also determine the time complexity of the algorithm for strings of lengths m and n.',
    given: math('A = ' + A + ', &nbsp; B = ' + B),
    fields: [numeric('Edit distance E(m,n)', distance), numeric('Alignment length (columns)', t.top.length), single('Time complexity', 'Θ(mn)', ['Θ(m+n)', 'Θ(min(m,n))', 'Θ(m log₂ n)'], rng)],
    hints: ['For empty prefixes enter E(i,0) = i and E(0,j) = j.', 'In each cell compare the path from above, from the left and diagonally. When tracing back, every move adds one column, even when the characters match.'],
    steps: ['Set the borders ' + math('E(i,0) = i, E(0,j) = j') + '. If the characters differ, I = 1. Otherwise I = 0.',
      'Fill the table in order using the formula ' + math('E(i,j) = min{E(i−1,j)+1, E(i,j−1)+1, E(i−1,j−1)+I}') + '. Example: ' + math(sample) + '.' + grid,
      'The distance is ' + math('E(' + m + ',' + n + ') = ' + distance) + '. From the final cell, in the chosen order, follow ' + math(t.path.join(' → ')) + '.',
      'Reverse the collected columns. You get <code>' + t.top + ' / ' + t.bottom + '</code>. The number of columns is <strong>' + t.top.length + '</strong>.',
      'For m·n inner cells we compute three candidates per cell. Hence the time is <strong>Θ(mn)</strong>.']
  } : {
    variantKey: [a, b],
    prompt: 'Use dynamic programming to determine the length of the longest common subsequence (LCS) and the time complexity of the table-based algorithm for strings of lengths m and n.',
    given: math('X = ' + A + ', &nbsp; Y = ' + B),
    fields: [numeric('LCS length, c(m,n)', distance), single('Time complexity', 'Θ(mn)', ['Θ(m+n)', 'Θ(min(m,n))', 'Θ(m log₂ n)'], rng)],
    hints: ['The value c(i,j) refers to prefixes of lengths i and j. The borders are 0.', 'For equal characters raise the diagonal value by 1. Otherwise take the larger of the upper and left neighbors.'],
    steps: ['Write zeros in the first row and column. For equal characters use ' + math('c(i−1,j−1) + 1') + ', for different ones ' + math('max{c(i−1,j), c(i,j−1)}') + '.',
      'Example calculation: ' + math(sample) + '.' + grid,
      'Read from the final cell ' + math('c(' + m + ',' + n + ') = ' + distance) + '. An example LCS is <code>' + t.top + '</code>.',
      'You fill m·n inner cells, each in constant time. Hence the time is <strong>Θ(mn)</strong>.']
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
      ? 'The file uses characters with ASCII codes from ' + start + ' do ' + (start + n - 1) + ' inclusive. Each has the same frequency (' + multiplier + ' per character) and originally takes 8 bits. ' + (shrink ? 'By what percentage does the size of the content shrink' : 'What percentage of the original size does the content take') + ' after Huffman coding? Ignore the tree encoding and padding to a full byte.'
      : 'From the given frequencies, compute how many bits the content encoded with the Huffman code takes. Originally each character takes 8 bits. Also determine the percentage of the original size. Ignore the tree encoding and padding to a full byte.',
    given: equal ? '' : table(['Character', ...weights.map((_, i) => String.fromCharCode(65 + i))], [['fᵢ', ...weights]], 'Character frequencies'),
    fields: equal ? [numeric(shrink ? 'Reduction (%)' : 'Share of original size (%)', shrink ? 100 - percent : percent, true)]
      : [numeric('Compressed content (bits)', cost), numeric('Share of original size (%)', percent, true)],
    hints: ['In each step take the two smallest weights and put their sum back into the priority queue.', 'C = Σ fᵢδᵢ. You get the same C by adding up all merge weights. For the percentage, divide by the original number of bits.'],
    steps: [(equal ? 'The number of distinct characters is ' + math((start + n - 1) + ' − ' + start + ' + 1 = ' + n) + '. ' : '') + 'The initial weights are ' + weights.join(', ') + '.',
      'Merge the two smallest and put the sum back. Merges in order: ' + merges.map(([a, b, w]) => math(a + ' + ' + b + ' = ' + w)).join('; ') + '.',
      'The sum of the merge weights gives ' + math('C = ' + merges.map(([, , w]) => w).join(' + ') + ' = ' + cost) + ' bits. Originally it is ' + math((size / 8) + ' · 8 = ' + size) + ' bits.',
      'The share is ' + math(cost + ' / ' + size + ' · 100% ≈ ' + number(percent) + '%') + '.' + (shrink ? ' The reduction is <strong>' + number(100 - percent) + '%</strong> because we subtract this share from 100%.' : '')]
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
    if (start < last) return id + ': ' + math(start + ' &lt; ' + last) + ', skip.';
    const why = last === -Infinity ? 'finishes earliest' : math(start + ' ≥ ' + last);
    selected.push(id);
    last = end;
    return id + ': ' + why + ', select (f = ' + end + ').';
  });
  return {
    variantKey: [short, gap, long, ...ids],
    prompt: 'Select the largest number of compatible activities. Starting exactly when the previous activity finishes is allowed.',
    given: table(['Activity', 'sᵢ', 'fᵢ'], shuffle(ts, rng), 'Start and finish times'),
    fields: [numeric('Maximum number of activities', selected.length), multi('Activities in the schedule obtained by choosing the earliest finish', [...ids].sort().map(id => [id, selected.includes(id)]))],
    hints: ['First sort the activities by increasing fᵢ.', 'If the last selected activity finishes at f, accept the next one when sᵢ ≥ f.'],
    steps: ['Order by finish time: ' + ordered.map(([id, , end]) => id + ' (' + end + ')').join(', ') + '.', ...steps,
      'The schedule is <strong>' + selected.join(', ') + '</strong>. The earliest finish leaves the most room for the following activities, so this choice achieves the maximum number.']
  };
}

function dynamicTable(rng) {
  const n = int(rng, 5, 20);
  const copies = [];
  for (let size = 1; size < n; size *= 2) copies.push(size);
  const sum = copies.reduce((a, b) => a + b, 0);
  return {
    prompt: 'Insert ' + n + ' elements into an initially empty dynamic table. The first insertion allocates one slot, and a full table doubles T.size before the insertion. One write or copy costs 1. Using the aggregate method, determine the actual cost of these insertions and the tight bound for a sequence of n insertions.',
    given: math('T.num = 0, &nbsp; T.size = 0'),
    fields: [numeric('Total actual cost for ' + n + ' insertions', n + sum), single('Tight bound for all n insertions', 'Θ(n)', ['Θ(1)', 'Θ(n log₂ n)', 'Θ(n²)'], rng)],
    hints: ['Every INSERT always pays 1 for the new element.', 'Copying happens only when T.num = T.size before the insertion. Capacities 1, 2, 4, … strictly smaller than the number of operations get copied.'],
    steps: ['Writing the new elements costs ' + n + '.',
      'Copying happens at insertions ' + copies.map(x => x + 1).join(', ') + ' and costs, in order, ' + copies.join(', ') + '.',
      'The total copying cost is ' + math(copies.join(' + ') + ' = ' + sum) + '. The total is ' + math(n + ' + ' + sum + ' = ' + (n + sum)) + '.',
      'For n insertions the geometric sum of copying is less than 2n. The total cost is at least n and less than 3n, hence <strong>Θ(n)</strong>. Per insertion this is amortized Θ(1).']
  };
}

function stack(rng) {
  const s = int(rng, 1, 7);
  const k = int(rng, 1, 10);
  const removed = Math.min(s, k);
  return {
    prompt: 'The stack has ' + s + ' elements. We execute MULTIPOP(S, ' + k + '), which removes at most ' + k + ' elements. Each removal costs 1. Determine the actual and amortized cost of the operation using the potential method.',
    given: math('Φ(S) = |S|'),
    fields: [numeric('Actual cost cᵢ', removed), numeric('Amortized cost aᵢ', 0)],
    hints: ['MULTIPOP removes min(k, |S|) elements.', 'The amortized cost is aᵢ = cᵢ + Φᵢ − Φᵢ₋₁.'],
    steps: ['' + math('min(' + k + ', ' + s + ') = ' + removed) + ' elements are removed, so cᵢ = ' + removed + '.',
      'The potential before is ' + s + ', after ' + math(s + ' − ' + removed + ' = ' + (s - removed)) + '. The change is ' + math((s - removed) + ' − ' + s + ' = −' + removed) + '.',
      'Substitute into the formula: ' + math('aᵢ = cᵢ + Φᵢ − Φᵢ₋₁ = ' + removed + ' + (' + (s - removed) + ' − ' + s + ') = 0') + '.']
  };
}

export const types = [
  ['asymptotic', 'P01', 'Asymptotic claims', '§ P01.1–2', asymptotic],
  ['duplicate', 'P01', 'Redundant number', '§ P01.4', duplicate],
  ['master', 'P02', 'Master theorem', '§ P02.3', master],
  ['tree', 'P02', 'Recursion tree', '§ P02.2', tree],
  ['annihilator', 'P03', 'Annihilator method', '§ P03.1–2', annihilator],
  ['substitution', 'P03', 'Change of variable', '§ P03.4', substitution],
  ['alignment', 'P04', 'String alignment', '§ P04.2', rng => prefixProblem(rng, true)],
  ['lcs', 'P04', 'Longest common subsequence', '§ P04.3', rng => prefixProblem(rng, false)],
  ['huffman', 'P05', 'Huffman code', '§ P05.2', huffman],
  ['activities', 'P05', 'Activity selection', '§ P05.1', activities],
  ['dynamic-table', 'P06', 'Dynamic table', '§ P06.5', dynamicTable],
  ['stack', 'P06', 'Stack potential', '§ P06.3', stack],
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
