import { int, numeric, number, pick, single, table } from './problem-format.mjs';
import { equation, fraction, notation, power, subscript, sum } from './math-html.mjs';
import { pathsToNull, redBlackTrace } from './red-black-tree.mjs';

function boundingPolynomial(rng) {
  const [a, b, c] = [int(rng, 2, 8), int(rng, 1, 8), int(rng, 1, 5)];
  const upper = a + b + c;
  const squared = power('n', 2);
  return {
    prompt: 'For n ≥ 1 find the largest c₁ and the smallest c₂ that hold in the proof of Θ(n²).',
    given: equation(subscript('c', 1), squared, '≤ f(n) = ' + a, squared, ' + ' + b + 'n + ' + c, ' ≤ ', subscript('c', 2), squared),
    fields: [numeric('Largest c₁', a), numeric('Smallest c₂', upper)],
    hints: ['Divide the whole inequality by n².', 'For the smallest upper bound substitute n = 1. For the largest lower bound consider n → ∞.'],
    steps: [
      'Divide the expression by n².' + equation(fraction('f(n)', squared), '= ' + a + ' +', fraction(b, 'n'), '+', fraction(c, squared)),
      'Both fractions are positive and tend to zero. The ratio is above ' + a + ' and can get arbitrarily close to it. Hence c₁ = ' + a + '.',
      'The ratio is largest when n = 1. You get c₂ = ' + a + ' + ' + b + ' + ' + c + ' = ' + upper + '.'
    ]
  };
}

function exactRecurrence(rng) {
  const base = int(rng, 1, 6), work = int(rng, 2, 7), depth = int(rng, 2, 5);
  const n = 2 ** depth;
  const total = n * base + (n - 1) * work;
  return {
    prompt: 'Compute the total cost T(' + n + ') and the contribution of the base cases. Assume n is a power of 2.',
    given: equation('T(1) = ' + base + ', T(n) = 2T(', fraction('n', 2), ') + ' + work),
    fields: [numeric('Total cost T(' + n + ')', total), numeric('Base cost of all leaves', n * base)],
    hints: ['The leaves are at depth log₂ n.', 'A full binary tree with n leaves has n−1 internal nodes.'],
    steps: [
      'At depth ' + depth + ' the argument is 1. There are ' + n + ' leaves, each with cost ' + base + '.',
      'There are ' + (n - 1) + ' internal nodes. Each contributes ' + work + '.',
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
    prompt: 'Expand the recurrence into a sum and compute T(' + last + '). Determine the first index of the sum.',
    given: equation('T(' + baseIndex + ') = ' + start + ', T(n) = T(n−1) + ' + multiplier + 'n, n > ' + baseIndex),
    fields: [numeric('Lower bound of the sum', baseIndex + 1), numeric('T(' + last + ')', answer)],
    hints: ['The base value stays outside the sum.', 'For an arithmetic sequence multiply the number of terms by the mean of the first and last.'],
    steps: [
      'The last recursive call with an added term has argument ' + (baseIndex + 1) + '. After it, the given base case remains.',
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
    prompt: 'Choose the optimal parenthesization and compute its number of scalar multiplications.',
    given: table(['Matrix', 'Dimensions'], sizes.slice(0, -1).map((value, i) => ['A' + (i + 1), value + ' × ' + sizes[i + 1]]), 'Matrix chain'),
    fields: [single('Optimal parenthesization', choices[Number(right < left)], [choices[Number(left < right)]], rng), numeric('Smallest number of multiplications', Math.min(left, right))],
    hints: ['Multiplying p × q by q × r gives p × r at cost p·q·r.', 'Compute the cost for both parenthesis positions.'],
    steps: [
      'If you multiply A₁A₂ first, you get a matrix of dimensions ' + a + ' × ' + c + '.' + equation(a + '·' + b + '·' + c + ' + ' + a + '·' + c + '·' + d + ' = ' + left),
      'If you multiply A₂A₃ first, you get a matrix of dimensions ' + b + ' × ' + d + '.' + equation(b + '·' + c + '·' + d + ' + ' + a + '·' + b + '·' + d + ' = ' + right),
      'Both ways give the same matrix. Take the smaller cost, ' + Math.min(left, right) + '.'
    ]
  };
}

function fractionalKnapsack(rng) {
  const [w1, w2, w3] = [int(rng, 2, 7), int(rng, 4, 9), int(rng, 3, 8)];
  const leftover = int(rng, 1, w2 - 1);
  const best = int(rng, 7, 10), middle = int(rng, 4, 6), low = int(rng, 1, 3);
  const value = w1 * best + leftover * middle;
  return {
    prompt: 'The knapsack has capacity ' + (w1 + leftover) + '. You may split items. Determine the maximum value and the fraction of item C you take.',
    given: table(['Item', 'Weight', 'Value'], [['A', w3, w3 * low], ['B', w1, w1 * best], ['C', w2, w2 * middle]], 'Available items'),
    fields: [numeric('Maximum value', value), numeric('Fraction of item C, from 0 to 1', leftover / w2, true)],
    hints: ['Sort the items by value per unit of weight.', 'When you reach C, take only the weight that fits.'],
    steps: [
      'Compute the ratios and order B, C, A.' + equation(fraction(w1 * best, w1), '= ' + best + ', ', fraction(w2 * middle, w2), '= ' + middle + ', ', fraction(w3 * low, w3), '= ' + low),
      'Take all of B. ' + leftover + ' units of weight remain, so you take ' + notation(fraction(leftover, w2)) + ' of item C.',
      equation(w1 * best, '+', fraction(leftover, w2), '·' + w2 * middle + ' = ' + w1 * best + ' + ' + leftover * middle + ' = ' + value)
    ]
  };
}

function counterFlips(rng) {
  const n = int(rng, 16, 63), bit = int(rng, 1, 4);
  const counts = Array.from({ length: 6 }, (_, index) => Math.floor(n / 2 ** index)).filter(Boolean);
  const total = counts.reduce((a, b) => a + b, 0);
  return {
    prompt: 'A 6-bit binary counter starts at zero. Perform ' + n + ' increments. How many times does bit ' + bit + ' change, and how many changes are there in total? The rightmost bit has index 0.',
    fields: [numeric('Changes of bit ' + bit, counts[bit]), numeric('All bit changes', total)],
    hints: ['The bit with index i changes at every 2ⁱ-th increment.', 'Add up the numbers of changes. A bit that never changes contributes 0.'],
    steps: [
      'For bit i, the number of full blocks of length ' + notation(power(2, 'i')) + ' gives the number of changes.',
      equation('⌊', fraction(n, power(2, bit)), '⌋ = ' + counts[bit]),
      'Add up the bit changes from the lowest bit upward.' + equation(counts.join(' + ') + ' = ' + total)
    ]
  };
}

function highestLevel(rng) {
  const [a, b] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
  const level = int(rng, 2, 5);
  const p = a / b;
  const numerator = a ** (level - 1), denominator = b ** (level - 1);
  return {
    prompt: 'The base list is L₁. For independent promotion attempts, compute the probability that a key reaches L' + level + ' and the probability that this is its highest list.',
    given: equation('p = ', fraction(a, b)),
    fields: [numeric('Probability of reaching L' + level, p ** (level - 1), true),
      numeric('Probability that L' + level + ' is the highest', p ** (level - 1) * (1 - p), true)],
    hints: ['You start at level L₁ before the first attempt.', 'For it to be the highest list, the next attempt must fail.'],
    steps: [
      'Reaching L' + level + ' takes ' + (level - 1) + ' consecutive successes.',
      equation(power(['(', fraction(a, b), ')'], level - 1), '=', fraction(numerator, denominator)),
      'For exactly this to be the highest list, one more failure is needed.' + equation(fraction(numerator, denominator), '·', fraction(b - a, b), '=', fraction(numerator * (b - a), denominator * b))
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
    rows.push([node.key, node.color === 'black' ? 'Black' : 'Red', node.left.key ?? 'NULL', node.right.key ?? 'NULL']);
    visit(node.left);
    visit(node.right);
  }
  visit(tree);
  return {
    prompt: 'Fill in the implicit NULL leaves and determine their number and the black height of the root ' + tree.key + '.',
    given: table(['Key', 'Color', 'Left', 'Right'], rows, 'Red-black tree nodes'),
    fields: [numeric('Number of NULL leaves', paths.length), numeric('Black height of the root', paths[0].count)],
    hints: ['Each missing child is a separate place for one NULL leaf.', 'For the black height count the black nodes after the root, including the final NULL.'],
    steps: [
      'You have ' + 2 * size + ' child slots, of which ' + (size - 1) + ' lead to a node with a key. That leaves ' + paths.length + ' NULL leaves.',
      ...paths.map(({ nodes, count }) => nodes.map(node => node.key === null ? 'NULL' : node.key + (node.color === 'black' ? ' (black)' : ' (red)')).join(' → ')
        + '. Without the root this path has ' + count + ' black nodes.'),
      'The number of black nodes is the same on all these paths, therefore bh(' + tree.key + ') = ' + paths[0].count + '.'
    ]
  };
}

function bTreeCapacity(rng) {
  const m = pick(rng, [3, 5, 7, 9]), h = int(rng, 1, 3);
  const capacity = m ** (h + 1) - 1;
  return {
    prompt: 'A B-tree of order ' + m + ' has height ' + h + '. The root is at depth 0. What is the maximum number of keys it can hold, and how many leaves are there then?',
    fields: [numeric('Maximum number of keys', capacity), numeric('Number of leaves at that maximum', m ** h)],
    hints: ['At depth i there are at most mⁱ nodes.', 'Every full node holds m−1 keys.'],
    steps: [
      'A full tree has, at depths 0 to ' + h + ', respectively ' + Array.from({ length: h + 1 }, (_, i) => m ** i).join(', ') + ' nodes. You read the number of leaves from the last depth.',
      equation((m - 1) + '·', sum('i=0', h), power(m, 'i'), '=', power(m, h + 1), '−1 = ' + capacity)
    ]
  };
}

function safeCut(rng) {
  const [ab, bc, cd] = [int(rng, 1, 5), int(rng, 2, 7), int(rng, 1, 5)];
  const ac = bc + int(rng, 1, 6), bd = bc + int(rng, 1, 5);
  return {
    prompt: 'AB and CD have been chosen. Determine the light edge across the cut S = {A,B} and the total weight of the resulting spanning tree.',
    given: table(['Edge', 'Weight'], [['AB', ab], ['AC', ac], ['BC', bc], ['BD', bd], ['CD', cd]], 'Undirected graph'),
    fields: [single('Light edge across the cut', 'BC', ['AB', 'AC', 'BD', 'CD'], rng), numeric('Total weight of the tree after adding', ab + cd + bc)],
    hints: ['An edge crosses the cut if exactly one endpoint is in S.', 'For the total weight add up all three chosen edges.'],
    steps: [
      'AB stays entirely in S, and CD in the other part. The cut respects {AB, CD}.',
      'AC, BC and BD cross the cut. Among their weights ' + ac + ', ' + bc + ' and ' + bd + ' the smallest is the weight of BC.',
      equation('w(AB)+w(CD)+w(BC)=' + ab + ' + ' + cd + ' + ' + bc + ' = ' + (ab + cd + bc))
    ]
  };
}

function bellmanFord(rng) {
  const a = int(rng, 5, 12), drop = int(rng, 2, 5), direct = a + int(rng, 1, 6);
  return {
    prompt: 'Run Bellman–Ford from A. In each pass relax the edges in the given order and apply the change immediately. Determine dist(C) after the first and after the second pass.',
    given: table(['Edge', 'Weight'], [['B → C', '−' + drop], ['A → C', direct], ['A → B', a]], 'Edge relaxation order'),
    fields: [numeric('dist(C) after pass 1', direct), numeric('dist(C) after pass 2', a - drop)],
    hints: ['Initially dist(A)=0, while dist(B)=dist(C)=∞.', 'Edge B → C comes first in both passes.'],
    steps: [
      'In the first pass B has not been reached yet when you look at B → C. A → C sets dist(C) = ' + direct + ', and A → B sets dist(B) = ' + a + '.',
      'In the second pass B → C is tense.' + equation(a + ' − ' + drop + ' = ' + (a - drop) + ' < ' + direct),
      'Relaxation sets pred(C) = B and dist(C) = ' + (a - drop) + '. The remaining edges no longer improve the distances.'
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
    prompt: 'Count the assignments of three variables for which the circuit output is 1. Which value of the third variable can give output 1?',
    given: equation('output = ' + middle + ' ∧ ' + finalTerm),
    fields: [numeric('Number of assignments with output 1', answer), single('Required value of variable ' + c, required, [inverted ? '1' : '0'], rng)],
    hints: ['The final conjunction requires both inputs to equal 1.', 'Then count only the pairs of values of the first two inputs.'],
    steps: [
      'The output AND requires ' + finalTerm + ' = 1, so ' + c + ' must be ' + required + '.',
      usingAnd ? 'The first AND gives 1 only for the pair (1,1).' : 'The first OR gives 1 for three pairs (0,1), (1,0) and (1,1).',
      'With the third variable fixed, the required number of assignments is ' + number(answer) + '.'
    ]
  };
}

export const practiceTypes = [
  ['polynomial-bounds', 'P01', 'Polynomial bounds', 'slides 21–39', boundingPolynomial],
  ['exact-recurrence', 'P02', 'Exact cost of a recursion tree', 'slides 33–41', exactRecurrence],
  ['recurrence-sum', 'P03', 'Expanding a recurrence into a sum', 'slides 72–78', recurrenceSum],
  ['matrix-chain', 'P04', 'Parenthesizing a matrix product', 'slides 55–81', matrixChain],
  ['fractional-knapsack', 'P05', 'Fractional knapsack', 'slides 48–57', fractionalKnapsack],
  ['counter-flips', 'P06', 'Aggregate counting of bit changes', 'slides 12–16', counterFlips],
  ['skip-highest', 'P07', 'Probability of reaching a level', 'slides 27–42', highestLevel],
  ['rb-null-paths', 'P08', 'NULL leaves and black height', 'slides 14–16', blackHeight],
  ['b-tree-capacity', 'P09', 'B-tree capacity', 'slides 40–47', bTreeCapacity],
  ['safe-cut', 'P10', 'Light edge across a cut', 'slides 77–85', safeCut],
  ['bellman-ford', 'P11', 'Edge relaxation in Bellman–Ford', 'slides 61–80', bellmanFord],
  ['circuit-count', 'P12', 'Counting assignments with output 1', 'slides 4–36', circuitCount]
];
