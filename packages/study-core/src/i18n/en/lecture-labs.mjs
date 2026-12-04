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
    throw new RangeError(`Enter ${min === max ? min : min + '–' + max} integers from ${from} to ${to}, separated by commas or spaces.`);
  }
  return values;
}

function masterLab(b, tree = false) {
  return {
    fields: {
      a: integer('Number of calls a', 3, 1, 24),
      b: integer('Divisor b', b, 2, 8),
      d: integer('Exponent d', 2, 0, 5),
      ...(tree ? { levels: integer('Depth L', 3, 1, 5) } : {})
    },
    solve({ a, b, d, levels }) {
      const work = d === 0 ? '1' : d === 1 ? 'n' : power('n', d);
      const denom = b ** d;
      const relation = a < denom ? '<' : a > denom ? '>' : '=';
      const result = a < denom ? work : a > denom ? power('n', [subscript('log', b), a])
        : d === 0 ? [subscript('log', b), 'n'] : [work, '·', subscript('log', b), 'n'];
      const steps = [
        `Read off a = ${a}, b = ${b} and ${notation('f(n) =', work)}.`,
        'Substitute a, b and d into the cost ratio.'
          + equation('R =', fraction('a', power('b', 'd')), '=', fraction(a, power(b, d)), '=', fraction(a, denom), relation, 1)
      ];
      if (tree) {
        const n = BigInt(b) ** BigInt(levels);
        const rows = Array.from({ length: levels + 1 }, (_, level) => {
          const nodes = BigInt(a) ** BigInt(level);
          const size = n / BigInt(b) ** BigInt(level);
          return [level, String(nodes), String(size), String(nodes * size ** BigInt(d))];
        });
        steps.push(`Internal level i has a<sup>i</sup> calls of size n/b<sup>i</sup>. For n = ${n} and T(1) = 1 you get ` +
          table(['i', 'Calls', 'Size', 'Level cost'], rows, 'Cost per level, including the leaves'));
      }
      const reason = a < denom ? 'The level cost decreases geometrically, so the sum has the order of the root cost.'
        : a > denom ? 'The level cost grows geometrically, so the sum has the order of the leaf cost.'
        : 'Every level has the same order of cost. There are Θ(log n) levels in total.';
      steps.push(reason + ' Therefore' + equation('T(n) ∈ Θ(', result, ')'));
      return { prompt: `Determine the order of growth of ${notation('T(n) =', a, 'T(', fraction('n', b), ') +', work)} with T(1) = 1.`, steps };
    }
  };
}

function stringLab(edit) {
  return {
    fields: { a: text('String A', edit ? 'AB' : 'ABC'), b: text('String B', edit ? 'AC' : 'ACB') },
    solve({ a, b }) {
      const A = [...a.trim()], B = [...b.trim()];
      if (A.length > 10 || B.length > 10) throw new RangeError('Enter at most 10 characters per string.');
      const d = prefixTable(A, B, edit);
      const trace = prefixTrace(A, B, d, edit);
      const m = A.length, n = B.length;
      const name = edit ? 'E' : 'c';
      const grid = table([name + '(i,j)', '∅', ...B.map(escapeHtml)],
        d.map((row, i) => [i ? escapeHtml(A[i - 1]) : '∅', ...row]), 'Prefixes of A by rows, prefixes of B by columns');
      const sample = m && n ? ` The first inner cell is ${name}(1,1) = ${d[1][1]}.` : '';
      return {
        prompt: `${edit ? 'Compute the edit distance' : 'Find the longest common subsequence'} for A = ${bold(escapeHtml(a.trim() || '∅'))} and B = ${bold(escapeHtml(b.trim() || '∅'))}.`,
        steps: [
          edit ? 'Set E(i,0) = i and E(0,j) = j.' : 'Set c(i,0) = 0 and c(0,j) = 0.',
          (edit ? 'Take the minimum of the deletion, insertion and diagonal costs. The diagonal costs 0 for equal characters, otherwise 1.'
            : 'If the last characters are equal, take the diagonal + 1. Otherwise take the larger of the upper and left cells.') + sample + grid,
          `${name}(${m},${n}) = ${bold(d[m][n])}. The traceback path is ${math(trace.path.join(' → '))}.`,
          edit ? `One optimal alignment is <code>${escapeHtml(trace.top || '∅')} / ${escapeHtml(trace.bottom || '∅')}</code>. It has ${bold(trace.path.length - 1)} columns.`
            : `One longest common subsequence is ${bold(escapeHtml(trace.top || '∅'))}, of length ${bold(d[m][n])}.`
        ]
      };
    }
  };
}

function huffmanLab(initial) {
  return {
    fields: { weights: text('Character frequencies', initial), bits: integer('Original bits per character', 8, 1, 16) },
    solve({ weights, bits }) {
      const frequencies = integerList(weights, { min: 2, max: 12, from: 1, to: 999 });
      if (2 ** bits < frequencies.length) throw new RangeError('Increase the number of original bits so that all distinct characters fit.');
      const merges = huffmanMerges(frequencies);
      const total = merges.reduce((sum, [, , weight]) => sum + weight, 0);
      const length = frequencies.reduce((sum, frequency) => sum + frequency, 0);
      const size = length * bits;
      const percent = total / size * 100;
      return {
        prompt: `The characters have frequencies ${bold(frequencies.join(', '))}. Compute the Huffman cost with ${bits} original bits per character.`,
        steps: [
          ...merges.map(([left, right, sum]) => `Merge the two smallest weights. Put ${math(`${left} + ${right} = ${sum}`)} back into the queue.`),
          `The sum of the merge weights is ${merges.map(merge => merge[2]).join(' + ')} = ${bold(total)} bits.`,
          `Originally it is ${length} · ${bits} = ${size} bits. The encoded share and the reduction are`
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
  return table(['Level', 'Nodes from left to right'], levels.map((nodes, level) =>
    [level, math(nodes.join(' &nbsp; '))]), 'B-tree');
}

function bTreeSteps(order, keys) {
  let root = { keys: [], children: [] };
  const included = new Set();
  return keys.map(key => {
    if (included.has(key)) return `Key ${key} is already in the tree. ` + bTreeLevels(root);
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
      promotions.push(`Node [${node.keys.join(', ')}] overflowed. Promote the middle key ${bold(median)}.`);
      return {
        median,
        left: { keys: node.keys.slice(0, middle), children: node.children.slice(0, middle + 1) },
        right: { keys: node.keys.slice(middle + 1), children: node.children.slice(middle + 1) }
      };
    }
    const split = insert(root);
    if (split) root = { keys: [split.median], children: [split.left, split.right] };
    return `Insert ${bold(key)} at its sorted position. ` + promotions.join(' ') + bTreeLevels(root);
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
    steps.push(`From the set {${[...included].join(', ')}} take the lightest outgoing edge ${bold(a + b)} of weight ${w}.`);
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
    skipLevel(index), ['Head', ...keys.map(key => key === focus ? bold(key) : key), 'Tail'].join(' → ')
  ]);
  return table(['Level', 'Keys in order'], rows.reverse(), caption);
}

function skipListSearch(levels, target) {
  const steps = [];
  let current = -Infinity;
  for (let index = levels.length - 1; index >= 0; index--) {
    const level = levels[index];
    const start = current === -Infinity ? 'head' : current;
    const moved = level.filter(key => key > current && key <= target);
    current = moved.at(-1) ?? current;
    const path = moved.length ? `On ${skipLevel(index)} move right ${bold([start, ...moved].join(' → '))}.`
      : `On ${skipLevel(index)} stay at ${current === -Infinity ? 'the head' : 'key ' + current}.`;
    if (current === target) {
      steps.push(path + ` This is the sought key ${bold(target)}.`);
      break;
    }
    const next = level.find(key => key > current);
    const reason = next === undefined ? ' The next one is the tail.' : ` The next key ${next} is greater than ${target}.`;
    const end = index ? ` Drop down from the current node to ${skipLevel(index - 1)}.` : ' There is nowhere further down from L₁. The key was not found.';
    steps.push(path + reason + end);
  }
  return steps;
}

export const lectureLabs = {
  duplicate: {
    fields: { n: integer('Largest number n', 4, 2, 24), duplicate: integer('Repeated number', 3, 1, 24) },
    solve({ n, duplicate }) {
      if (duplicate > n) throw new RangeError('The repeated number must be between 1 and n.');
      const values = Array.from({ length: n }, (_, i) => i + 1);
      values.splice(duplicate, 0, duplicate);
      const expected = n * (n + 1) / 2;
      const actual = expected + duplicate;
      return {
        prompt: `Find the redundant number in the array ${math('[' + values.join(', ') + ']')}.`,
        steps: [
          `The sum of the input is ${values.join(' + ')} = ${actual}.`,
          'The expected sum without the extra element follows from the formula for the sum of the first n numbers.'
            + equation(fraction('n(n+1)', 2), '=', fraction([n, '·', n + 1], 2), '=', expected),
          'Subtract the expected sum. The difference is the repeated number.' + equation(actual, '−', expected, '=', duplicate)
        ]
      };
    }
  },
  polynomial: {
    fields: { a: integer('Coefficient of n²', 3, 1, 30), b: integer('Coefficient of n', 5, 0, 30), c: integer('Constant', 7, 0, 30) },
    solve({ a, b, c }) {
      const f = `${a}n² + ${b}n + ${c}`;
      return { prompt: `Prove that ${math(f)} ∈ Θ(n²).`, steps: [
        'For n ≥ 1 we have n ≤ n² and 1 ≤ n².',
        `${math(`${a}n² ≤ ${f} ≤ (${a} + ${b} + ${c})n² = ${a + b + c}n²`)}.`,
        `Take c₁ = ${a}, c₂ = ${a + b + c} and n₀ = 1. This gives ${bold('Θ(n²)')}.`
      ] };
    }
  },
  master: masterLab(2),
  recursionTree: masterLab(4, true),
  annihilator: {
    fields: { start: integer('T(0)', 0, -20, 20), next: integer('T(1)', 1, -20, 20), forcing: integer('Constant k', 2, -20, 20) },
    solve({ start, next, forcing }) {
      const t2 = 4 * next - 3 * start + forcing;
      const delta1 = next - start;
      const delta2 = t2 - next;
      const C = (delta2 - delta1) / 4;
      const B = delta1 - 2 * C;
      const A = start - C;
      const t = forcing < 0 ? ' − ' + -forcing : ' + ' + forcing;
      return { prompt: `Solve T(n) = 4T(n−1) − 3T(n−2)${t}, with T(0) = ${start} and T(1) = ${next}.`, steps: [
        'Read off the homogeneous polynomial Q(L) = L² − 4L + 3 = (L−1)(L−3).',
        forcing ? 'The constant adds the factor L−1. The general form is A + Bn + C·3<sup>n</sup>.'
          : 'The homogeneous solution has the form A + C·3<sup>n</sup>. In the next calculation use B = 0.',
        `T(2) = 4·(${next}) − 3·(${start})${t} = ${t2}. From the adjacent initial equations you get B + 2C = ${delta1} and B + 6C = ${delta2}.`,
        `Subtract the differences. 4C = ${delta2} − (${delta1}) = ${delta2 - delta1}, so C = ${number(C)}. Then B = ${delta1} − 2·(${number(C)}) = ${number(B)}, and A = ${start} − (${number(C)}) = ${number(A)}.`,
        `The solution is ${bold(`T(n) = ${number(A)} + (${number(B)})n + (${number(C)})·3<sup>n</sup>`)}.`
      ] };
    }
  },
  edit: stringLab(true),
  lcs: stringLab(false),
  huffman: huffmanLab('5, 7, 10'),
  huffmanEqual: huffmanLab('1, 1, 1, 1, 1, 1, 1, 1, 1, 1'),
  counter: {
    fields: { bits: integer('Number of bits', 3, 1, 8), times: integer('Number of increments', 4, 1, 20) },
    solve({ bits, times }) {
      const states = Array.from({ length: times + 1 }, (_, i) => (i % 2 ** bits).toString(2).padStart(bits, '0'));
      let total = 0;
      const steps = states.slice(1).map((current, i) => {
        const previous = states[i];
        const cost = [...current].filter((bit, j) => bit !== previous[j]).length;
        const before = [...previous].filter(bit => bit === '1').length;
        const after = [...current].filter(bit => bit === '1').length;
        total += cost;
        return `<code>${previous} → ${current}</code>. Actual cost c = ${bold(cost)}. The potential changes from ${before} to ${after}, so a = ${cost} + ${after} − ${before} = ${cost + after - before}.`;
      });
      return {
        prompt: `Increment a ${bits}-bit counter from zero ${times} times and count the bit flips.`,
        steps: [...steps, `${bold(total)} flips in total. Bit i flips once every ${notation(power(2, 'i'))} increments. Add up the integer parts.`
          + equation(Array.from({ length: bits }, (_, i) => Math.floor(times / 2 ** i)).join(' + '), '=', total)]
      };
    }
  },
  hash: {
    fields: { m: integer('Number of buckets m', 7, 2, 12), keys: text('Keys in order', '10, 17, 24, 5'), search: integer('Search for and delete key', 17, 0, 999) },
    solve({ m, keys, search }) {
      const values = integerList(keys, { min: 1, max: 12, from: 0, to: 999 });
      if (new Set(values).size !== values.length) throw new RangeError('Enter distinct keys.');
      const buckets = Array.from({ length: m }, () => []);
      const steps = values.map(value => {
        const index = value % m;
        buckets[index].unshift(value);
        return `${value} mod ${m} = ${index}. CH-Insert adds at the head, so T[${index}] reads ${bold(buckets[index].join(' → '))}.`;
      });
      const bucket = search % m;
      const chain = buckets[bucket];
      const index = chain.indexOf(search);
      const read = index < 0 ? chain : chain.slice(0, index + 1);
      const remaining = chain.filter(key => key !== search);
      return {
        prompt: `Insert ${bold(values.join(', '))} for h(k) = k mod ${m}. Then search for key ${search} and delete it if it exists.`,
        steps: [...steps,
          'Read off the chains and compute the load factor.' + equation('α =', fraction('n', 'm'), '=', fraction(values.length, m)) +
            table(['Bucket', 'Chain'], buckets.map((bucket, i) => [i, bucket.join(' → ') || '∅']), 'Hash table'),
          `CH-Search(${search}) goes to T[${bucket}]. ${read.length ? 'It examines ' + read.join(' → ') + '. ' : ''}${index < 0 ? 'The key was not found.' : 'The key was found.'}`,
          index < 0 ? 'There is no record to delete because the search returned NULL.'
            : `CH-Delete removes the record that was found. Bucket T[${bucket}] now contains ${bold(remaining.join(' → ') || '∅')}.`]
      };
    }
  },
  skipList: {
    fields: {
      target: integer('Search for key', 7, 0, 99),
      key: integer('New key', 6, 0, 99),
      promotions: integer('Successful promotions', 2, 0, 3),
      remove: integer('Delete key', 5, 0, 99)
    },
    solve({ target, key, promotions, remove }) {
      if (skipExampleLevels[0].includes(key)) throw new RangeError('The new key already exists. Choose a different key to insert.');
      const height = promotions + 1;
      const levels = Array.from({ length: Math.max(height, skipExampleLevels.length) }, (_, index) => skipExampleLevels[index] ?? []);
      const inserted = levels.map((keys, index) => index < height ? [...keys, key].sort((a, b) => a - b) : keys);
      const positions = levels.slice(0, height).map((keys, index) => {
        const previous = keys.filter(value => value < key).at(-1);
        return `in ${skipLevel(index)} after ${previous === undefined ? 'the head' : 'key ' + previous}`;
      });
      const duplicates = inserted.flatMap((keys, index) => keys.includes(remove) ? [skipLevel(index)] : []);
      const result = inserted.map(keys => keys.filter(value => value !== remove));
      const promotionText = ['with no promotions', 'with one promotion', 'with two promotions', 'with three promotions'][promotions];
      return {
        prompt: `<p>Find ${bold(target)}. Then insert ${bold(key)} ${promotionText} and delete ${bold(remove)} if it exists.</p>`
          + skipListTable(skipExampleLevels, 'Initial skip list'),
        steps: [
          ...skipListSearch(skipExampleLevels, target),
          `Insert ${bold(key)} ${positions.join(', ')}. The first failure stops copying to the next level.`
            + skipListTable(inserted, `After inserting key ${key}`, key),
          duplicates.length
            ? `Key ${bold(remove)} is in ${duplicates.join(', ')}. Remove it from each of those lists and link its neighbors.`
              + skipListTable(result, `After deleting key ${remove}`)
            : `Key ${remove} is not in L₁, so there are no copies above it either. The deletion is not performed.`
        ]
      };
    }
  },
  traversal: {
    fields: { order: choice('Order', 'PREORDER', ['PREORDER', 'INORDER', 'POSTORDER']) },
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
        prompt: `Traverse the tree with the ${bold(order)} algorithm. The root A has children B, C and D. B has the child E.`,
        steps: [order === 'PREORDER' ? 'Visit the node on entry, before its children.'
          : order === 'INORDER' ? 'Visit the node after traversing the first child, then traverse the remaining children.'
          : 'Visit the node after you have traversed all of its children.',
        ...visited.map((node, i) => `Visit ${bold(node)}. The order so far is ${math(visited.slice(0, i + 1).join(' → '))}.`)]
      };
    }
  },
  bTree: {
    fields: { order: choice('Order m', '5', ['3', '5', '7', '9']), keys: text('Keys in order', '1, 12, 8, 2, 25') },
    solve({ order, keys }) {
      const values = integerList(keys, { min: 1, max: 16, from: -999, to: 999 });
      return { prompt: `Insert ${bold(values.join(', '))} into a B-tree of order ${order}.`, steps: [
        `A node can hold at most ${Number(order) - 1} keys. When it accumulates ${order}, split it around the middle key.`,
        ...bTreeSteps(Number(order), values)
      ] };
    }
  },
  spanning: {
    fields: { method: choice('Algorithm', 'Kruskal', ['Kruskal', 'Prim from D']), weights: text('Weights in order AB, BC, AC, CD, AD', '1, 2, 3, 4, 7') },
    solve({ method, weights }) {
      const values = integerList(weights, { min: 5, max: 5, from: -99, to: 99 });
      const edges = spanningEdges.map(([a, b], i) => [a, b, values[i]]);
      let result;
      if (method === 'Kruskal') {
        const { sorted, chosen, explain } = kruskal(graphVertices, edges);
        result = { chosen, steps: [
          'Sort the edges in ascending order. ' + sorted.map(edge => edgeName(edge) + ' (' + edge[2] + ')').join(', ') + '.',
          ...explain.slice(0, sorted.indexOf(chosen.at(-1)) + 1)
        ] };
      } else {
        result = primFromD(edges);
      }
      const weightsUsed = result.chosen.map(edge => edge[2]);
      return {
        prompt: `Determine the minimum spanning tree. ${math(edges.map(edge => edgeName(edge) + ' = ' + edge[2]).join(', '))}.`,
        steps: [...result.steps, `The selected edges are ${bold(result.chosen.map(edgeName).join(', '))}. The total weight is ${weightsUsed.join(' + ')} = ${bold(weightsUsed.reduce((sum, w) => sum + w, 0))}.`]
      };
    }
  },
  dijkstra: {
    fields: { ab: integer('Weight A → B', 5, 0, 99), ac: integer('Weight A → C', 2, 0, 99), cb: integer('Weight C → B', 1, 0, 99) },
    solve({ ab, ac, cb }) {
      const { dist, pred, steps } = dijkstra(['A', 'B', 'C'], [['A', 'B', ab], ['A', 'C', ac], ['C', 'B', cb]], 'A');
      return {
        prompt: `Find the shortest path from A to B. The weights are A → B = ${ab}, A → C = ${ac} and C → B = ${cb}.`,
        steps: ['Postavi dist(A) = 0, dist(B) = dist(C) = ∞.', ...steps,
          `Follow the predecessors from B back to A. The path is ${bold(pred.B === 'A' ? 'A → B' : 'A → C → B')}, with cost ${bold(dist.B)}.`]
      };
    }
  },
  floyd: {
    fields: { ab: integer('Weight A → B', 3, -99, 99), bc: integer('Weight B → C', 2, -99, 99), ac: integer('Weight A → C', 8, -99, 99) },
    solve({ ab, bc, ac }) {
      const d = [[0, ab, ac], [Infinity, 0, bc], [Infinity, Infinity, 0]];
      const vertices = ['A', 'B', 'C'];
      const grid = () => table(['From / To', ...vertices], d.map((row, i) => [vertices[i], ...row.map(displayInfinity)]), 'Distance matrix');
      const steps = ['Write zeros on the diagonal, the weights of the direct edges, and ∞ elsewhere.' + grid()];
      for (let k = 0; k < d.length; k++) {
        for (let i = 0; i < d.length; i++) {
          for (let j = 0; j < d.length; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        }
        steps.push(k === 1 ? `Via B you get d(A,C) = min(${ac}, ${ab} + (${bc})) = ${bold(d[0][2])}.` + grid()
          : `The intermediate vertex ${vertices[k]} does not shorten any path.`);
      }
      return { prompt: `Compute the distances for A → B = ${ab}, B → C = ${bc}, A → C = ${ac}.`, steps };
    }
  },
  circuit: {
    fields: { x1: choice('Input x₁', '0', ['0', '1']), x2: choice('Input x₂', '1', ['0', '1']) },
    solve({ x1, x2 }) {
      const { y, z } = circuit(Number(x1), Number(x2));
      const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => {
        const evaluated = circuit(a, b);
        const row = [a, b, evaluated.y, evaluated.z, evaluated.z];
        return a === Number(x1) && b === Number(x2) ? row.map(bold) : row;
      });
      return {
        prompt: `For the circuit y = x₁ ∧ x₂, z = ¬y, check whether the input (${x1}, ${x2}) is a satisfiability witness.`,
        steps: [
          `The first gate gives y = ${x1} ∧ ${x2} = ${bold(y)}. Then z = ¬${y} = ${bold(z)}.`,
          'The SAT formula is ' + math('(y ⇔ (x₁ ∧ x₂)) ∧ (z ⇔ ¬y) ∧ z') + '. The first two equivalences check the gates, and the final z requires output 1.',
          (z ? 'The given input is a witness because the output is 1.' : 'This input gives z = 0. Find an input with z = 1 in the table.') +
            table(['x₁', 'x₂', 'y', 'z', 'F'], rows, 'The row of the selected input is bold')
        ]
      };
    }
  }
};
