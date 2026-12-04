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
    prompt: 'An empty hash table has ' + m + ' buckets (from 0 to ' + (m - 1) + '). Add the keys in the given order with the CH-Insert operation. Compute the head of bucket T[' + bucket + '] and the load factor α.',
    given: math('h(k) = k mod ' + m + ' · keys: ' + keys.join(', ')),
    fields: [single('Key at the head of bucket T[' + bucket + ']', String(chain[0]), [...chain.slice(1), wrongKey].map(String), rng), numeric('Load factor α', keys.length / m, true)],
    hints: ['For each key, compute the remainder of division by m.', 'CH-Insert adds at the front of the list in the bucket. In α = n/m, n denotes the total number of elements.'],
    steps: ['Mapping in order: ' + keys.map(key => math(key + ' mod ' + m + ' = ' + key % m)).join(', ') + '.',
      'Keys ' + [...chain].reverse().join(', ') + ' go into bucket ' + bucket + '. Each new one arrives at the head, so the list from the head reads ' + chain.join(' → ') + '.',
      'The head is ' + chain[0] + '. All ' + m + ' buckets together hold ' + keys.length + ' elements, so ' + math('α = ' + keys.length + '/' + m) + '.']
  };
}

function skipList(rng) {
  const p = pick(rng, [0.25, 0.5, 0.75]);
  const key = int(rng, 11, 89);
  const promotions = int(rng, 0, 3);
  const tosses = [...Array.from({ length: promotions }, () => int(rng, 1, p * 100) / 100), int(rng, p * 100 + 1, 99) / 100];
  const text = value => String(value);
  const target = int(rng, 2, 4);
  const required = target - 1;
  const level = 'L<sub>' + target + '</sub>';
  const probability = p ** required;
  return {
    prompt: 'Add key ' + key + ' to a skip list according to the pseudocode Insert(k). On which highest list does it appear after the given rand() outcomes? For the same p, compute the probability that any new key reaches ' + level + '.',
    given: math('p = ' + text(p) + ' · rand() outcomes: ' + tosses.map(text).join(' / ')),
    fields: [numeric('Index of the highest list (e.g. 1 for L₁)', promotions + 1), numeric('Probability of reaching L' + target + ' (from 0 to 1)', probability, true)],
    hints: ['Every key goes into the bottom list L₁.', 'For each promotion the condition is rand() ≤ p. Count the steps from L₁ to ' + level + '.'],
    steps: ['Insert(k) places ' + key + ' in L₁, to the right of its predecessor.',
      ...tosses.map((value, i) => 'Outcome ' + text(value) + (value <= p ? ' ≤ ' + text(p) + ' adds a copy to L<sub>' + (i + 2) + '</sub>.' : ' &gt; ' + text(p) + ' stops the promotion.')),
      'The highest list is L<sub>' + (promotions + 1) + '</sub>. For ' + level + ' the number of promotions is ' + required
      + ', so the probability is ' + notation(power('p', required), '= ' + text(probability)) + '.']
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
  const rule = { PREORDER: 'the root, then all subtrees in order', INORDER: 'the first subtree, the root, then the other subtrees in order', POSTORDER: 'all subtrees in order, then the root' };
  const sequence = order => orders[order].join(', ');
  const select = name => single(name + '()', sequence(name),
    [...Object.keys(orders).filter(n => n !== name).map(sequence), [...orders[name]].reverse().join(', ')], rng);
  return {
    prompt: 'Determine the traversal order of the ordered tree for ' + first + '() and ' + second + '(). The children are listed from left to right.',
    given: table(['Node', 'Children in order'], [[a, [b, c, d].join(', ')], [b, [e, f].join(', ')], [d, g]], 'The root is ' + a + '. The other nodes are leaves.'),
    fields: [select(first), select(second)],
    hints: ['First separate the three subtrees of the root and their given order.', 'For ' + first + ': ' + rule[first] + '. For ' + second + ': ' + rule[second] + '.'],
    steps: ['The root is ' + a + ', and its subtrees begin in order at ' + [b, c, d].join(', ') + '.',
      ...[first, second].map(name => name + ' visits ' + rule[name] + '. The subtree rooted at ' + b + ' gives ' + orders[name].filter(x => [b, e, f].includes(x)).join(', ')
        + ', and the one rooted at ' + d + ' gives ' + orders[name].filter(x => [d, g].includes(x)).join(', ') + '. Entire traversal: <strong>' + sequence(name) + '</strong>.')]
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
    prompt: 'Insert key ' + x + ' into a red-black tree using the bottom-up approach. Choose the scenario using the lecture labels and determine the root after the fix.',
    given: math('D = ' + g + ' (black); left child O = ' + p + ' (red); right child S = NULL (black).') + '<p>Both children of O are NULL.</p>',
    fields: [single('Scenario', 'Scenario ' + scenario, [1, 2, 3, 4].filter(i => i !== scenario).map(i => 'Scenario ' + i), rng), numeric('Key in the root after the fix', root)],
    hints: ['The new node x is inserted as in a binary search tree and colored red.', 'Uncle S is black. Compare the sides of the links D–O and O–x.'],
    steps: ['x is the ' + (straight ? 'left' : 'right') + ' child of O, and O is the left child of D. Both x and O are red, while S is black.',
      straight ? 'Both links go left. In scenario 4, color O black and D red and rotate right around D.' : 'The links go in different directions. In scenario 3, color x black and D red, rotate left around O and then right around D.',
      'The root after the rotation is ' + root + '. The two remaining keys are to its left and right according to the order.']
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
    [c, b, a, 'left then left', 'Perform a right rotation around ' + c + ', then a right rotation around ' + b + '.'],
    [a, b, c, 'right then right', 'Perform a left rotation around ' + a + ', then a left rotation around ' + b + '.'],
    [c, a, b, 'left then right', 'Perform a left rotation around ' + a + ', then a right rotation around ' + c + '.'],
    [a, c, b, 'right then left', 'Perform a right rotation around ' + c + ', then a left rotation around ' + a + '.']
  ][shape];
  const rightChild = x === c ? 'No right child' : String(x === a ? b : c);
  return {
    prompt: 'In the given binary search tree, perform SPLAY(' + x + ', T). How many rotations are needed and which key is then the right child of the root?',
    given: math('Root ' + d + ' → child ' + p + ' → child ' + x + '.') + '<p>The path from the root is ' + path + '. The tree has exactly three nodes.</p>',
    fields: [numeric('Number of rotations', 2), single('Right child of the root', rightChild, [...numbers.map(String), 'No right child'].filter(value => value !== rightChild), rng)],
    hints: ['x has both a parent and a grandparent, so one of the two scenarios with two rotations applies.', 'Equal sides give two rotations in the same direction. Different sides require first rotating x with its parent.'],
    steps: ['From the grandparent to x we go ' + path + ', which is scenario ' + (shape < 2 ? '2' : '3') + '.',
      steps + ' That is two rotations in total.',
      'x = ' + x + ' becomes the root. ' + (rightChild === 'No right child' ? 'It is the largest of the keys, so it has no right child.' : 'The right child is ' + rightChild + ', according to the key order after the rotations.')]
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
    prompt: 'A B-tree of order ' + m + ' consists of a single leaf that is also the root. Insert key ' + numbers[index] + '. Determine the new root key and the number of keys in its left child.',
    given: math('Root leaf: [' + base.join(', ') + ']'),
    fields: [numeric('Key in the new root', numbers[middle]), numeric('Number of keys in the left child', middle)],
    hints: ['A leaf of order m may contain at most m − 1 keys.', 'Sort all m keys. The middle one goes up, and the rest is split into two leaves.'],
    steps: ['Inserting the key at the proper position gives the sorted sequence [' + numbers.join(', ') + '].',
      'There are ' + m + ' keys, more than the allowed ' + (m - 1) + '. The middle key ' + numbers[middle] + ' becomes the new root.',
      'The left leaf gets [' + numbers.slice(0, middle).join(', ') + '], and the right one [' + numbers.slice(middle + 1).join(', ') + ']. The left one contains ' + middle + ' keys.']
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
    return label + '(' + x + ', ' + y + '): the representatives are ' + xp + ' and ' + yp + '. Set parent(' + yp + ') = ' + xp + '.';
  });
  const member = variant ? e : c;
  const path = [member];
  while (parent[path.at(-1)] !== path.at(-1)) path.push(parent[path.at(-1)]);
  const root = path.at(-1);
  return {
    prompt: 'Perform the given operations on disjoint sets. Union(x,y) sets parent(yRep) = xRep without compression. At the end, perform PC-Find-Set(' + member + '). What is the representative and for which objects does the pointer change?',
    given: '<pre>Make-Set for ' + [a, b, c, d, e, f].sort().join(', ') + '\n' + operations.map(([op, x, y]) => op + '(' + x + ', ' + y + ')').join('\n') + '</pre>',
    fields: [single('Representative of the set', root, [a, b, c, d, e, f].filter(i => i !== root).slice(0, 3), rng),
      multi('Objects whose parent value changes', [a, b, c, d, e, f].sort().map(x => [x, path.includes(x) && parent[x] !== root]))],
    hints: ['Make-Set(x) initially sets parent(x) = x. In Union, first look up both representatives.', 'PC-Find-Set redirects the nodes on the path. A node that already points to the root keeps its value.'],
    steps: [...rows, 'PC-Find-Set follows ' + path.join(' → ') + ' and returns ' + root + '. Nodes ' + path.slice(0, -2).join(', ') + ' now point directly to ' + root + '.']
  };
}

export function kruskal(vertices, edges) {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  const component = Object.fromEntries(vertices.map(v => [v, v]));
  const chosen = [];
  const explain = sorted.map(edge => {
    const [a, b, w] = edge;
    if (component[a] === component[b]) return a + '–' + b + ' (' + w + ') skip, because they are already in the same component.';
    chosen.push(edge);
    const from = component[b];
    for (const v of vertices) if (component[v] === from) component[v] = component[a];
    return a + '–' + b + ' (' + w + ') add and merge the components.';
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
    prompt: 'Use Kruskal\'s algorithm to determine the edges of the minimum spanning tree (MST) and the total weight. The graph is undirected.',
    given: table(['Edge', 'w'], shuffle(edges, rng).map(([a,b,w]) => [a + '–' + b, w]), 'Edge weights'),
    fields: [numeric('Total weight w(T)', total), multi('Edges in the MST', edges.map(edge => [edge[0] + '–' + edge[1], chosen.includes(edge)]))],
    hints: ['Each vertex starts as its own set. Sort the edges ascending by w.', 'Add an edge only if the representatives of its endpoints differ.'],
    steps: ['Sorted edges: ' + sorted.map(([a, b, w]) => a + '–' + b + ' (' + w + ')').join(', ') + '.', ...explain,
      'The MST contains ' + chosen.length + ' edges. ' + math('w(T) = ' + chosen.map(x => x[2]).join(' + ') + ' = ' + total) + '.']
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
    bfsSteps.push(v + ' adds ' + (next.join(', ') || '∅'));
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
    prompt: 'Determine the order of first visits starting from vertex ' + start + ' for recursive DFS and for BFS. In both cases consider neighbors alphabetically. In BFS, mark a vertex when it is put into the queue.',
    given: table(['Vertex', 'Neighbors'], nodes.map(v => [v, sequence(adj[v])]), 'Undirected graph as an adjacency list'),
    fields: [field('DFS', dfs, bfs), field('BFS', bfs, dfs)],
    hints: ['Recursive DFS goes to the end of one branch before backtracking.', 'BFS takes the next vertex from the front of the queue and appends its still unmarked neighbors at the end.'],
    steps: ['Mark ' + start + ' as soon as the traversal starts.',
      'For DFS, at each vertex continue recursively through the first still unmarked neighbor. Order of first visits: <strong>' + sequence(dfs) + '</strong>.',
      'For BFS, start with the queue [' + start + ']. Additions during processing: ' + bfsSteps.join(' · ') + '. Order of first visits: <strong>' + sequence(bfs) + '</strong>.']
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
    steps.push('Extract ' + v + ' with dist = ' + dist[v] + '. ' + (change.length ? change.join(' · ') + '.' : 'No updates.'));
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
    prompt: 'Use Dijkstra\'s algorithm to determine dist(' + t + ') and pred(' + t + ') from source ' + s + '. Break ties during extraction alphabetically. With equal cost, keep the old predecessor.',
    given: table(['Edge', 'w'], shuffle(edges, rng).map(([from, to, w]) => [from + ' → ' + to, w]), 'Directed weighted graph'),
    fields: [numeric('dist(' + t + ') from source ' + s, dist[t]), single('pred(' + t + ') in the shortest-path tree', pred[t], nodes.filter(v => v !== t && v !== pred[t]), rng)],
    hints: ['Start with dist(s) = 0 and dist(v) = ∞ for every other vertex.', 'Extract the vertex with the smallest distance. Relax edge (u,v) if dist(u) + w(u,v) &lt; dist(v).'],
    steps: ['Set dist(' + s + ') = 0, the other distances to ∞ and all predecessors to NULL.', ...steps,
      'Follow pred backwards from ' + t + ' and reverse the order. The path is <strong>' + path.join(' → ') + '</strong>, with total weight ' + dist[t] + '.']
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
    prompt: 'Check whether the given input is a certificate of satisfiability of the circuit. Compute the intermediate value x and the output y. Use 0 for false and 1 for true.',
    given: math('x = (' + al + ' ' + left.name + ' ' + bl + '), &nbsp; y = (x ' + right.name + ' ' + cl + ')') + '<p>Input: ' + [a,b,c].map((v,i) => v + ' = ' + values[i]).join(', ') + '.</p>',
    fields: [single('Value of x', String(mid), [String(1-mid)], rng), single('Is this input a certificate of satisfiability?', out ? 'Yes, y = 1' : 'No, y = 0', [out ? 'No, y = 0' : 'Yes, y = 1'], rng)],
    hints: ['First apply the negations to the input variables where needed.', 'Compute x before y. A satisfiability witness must produce a true output.'],
    steps: ['After the negations, we have ' + [al,bl,cl].map((v,i) => v + ' = ' + [av,bv,cv][i]).join(', ') + '.',
      'Substitute into the first gate: ' + math('x = ' + av + ' ' + left.name + ' ' + bv + ' = ' + mid) + '.',
      'The output is ' + math('y = ' + mid + ' ' + right.name + ' ' + cv + ' = ' + out) + '. ' + (out ? 'A certificate of satisfiability has been obtained.' : 'This input is not a certificate of satisfiability. To draw a conclusion about the circuit, check the other inputs too.')]
  };
}

function reduction(rng) {
  const [u,v] = shuffle(['a','b','c','d','e','f'],rng).slice(0,2);
  const [x,y] = shuffle(['x','y','z'],rng).slice(0,2);
  const g = pick(rng,boolOperations);
  const not = rng() < 0.5;
  const wire = not ? '¬' + x : '(' + x + ' ∨ ' + u + ')';
  const other = not ? '(' + x + ' ∧ ' + v + ')' : '¬' + x;
  const gate = (g === boolOperations[0] ? 'AND (' : 'OR (') + u + ', ' + v + ')';
  const flip = g === boolOperations[0] ? '∨' : '∧';
  const term = (op, out = y) => '(' + x + ' = (' + u + ' ' + op + ' ' + v + ')) ∧ (' + out + ' = ' + wire + ') ∧ ' + y;
  return {
    prompt: 'Reduce the satisfiability of the given circuit to SAT using the procedure from the slides. Which formula links the gates and requires a true circuit output?',
    given: '<p>The first gate is ' + gate + ' with output ' + math(x) + '. The second gives ' + math(y + ' = ' + wire) + '. The circuit output is ' + math(y) + '.</p>',
    fields: [single('Formula describing the satisfiability of the circuit', term(g.name), [
      term(flip),
      '(' + x + ' = (' + u + ' ' + g.name + ' ' + v + ')) ∧ (' + y + ' = ' + other + ') ∧ ' + y,
      '(' + x + ' = (' + u + ' ' + g.name + ' ' + v + ')) ∧ (' + y + ' = ' + wire + ') ∧ ¬' + y
    ],rng)],
    hints: ['Assign one intermediate variable to the output of each gate.', 'Join the gate equalities with conjunction and then add the output variable as a separate condition.'],
    steps: ['The first gate is written as ' + math(x + ' = (' + u + ' ' + g.name + ' ' + v + ')') + '.',
      'The second gate gives ' + math(y + ' = ' + wire) + '. The equality ensures that the intermediate variable has exactly the value of its gate\'s output.',
      'Add the condition ' + math(y) + ' to the conjunction so that the output is 1. The whole formula reads ' + math(term(g.name)) + '.']
  };
}

export const laterTypes = [
  ['chained-hash', 'P07', 'Chained hashing', 'slides 13–19', chainedHash],
  ['skip-list', 'P07', 'Skip list', 'slides 22–31', skipList],
  ['tree-traversal', 'P08', 'Ordered tree traversal', 'slides 8–11', traversal],
  ['red-black', 'P08', 'Insertion into a red-black tree', 'slides 20–27', redBlack],
  ['splay', 'P09', 'Self-adjusting tree', 'slides 13–18', splay],
  ['b-tree', 'P09', 'Insertion into a B-tree', 'slides 34–42', bTree],
  ['disjoint', 'P10', 'Disjoint sets', 'slides 12–13, 33–35', disjoint],
  ['mst', 'P10', 'Kruskal\'s algorithm', 'slides 49, 59–64', mst],
  ['graph-traversal', 'P11', 'Graph traversal with DFS and BFS', 'slides 6–18', graphTraversal],
  ['shortest', 'P11', 'Dijkstra\'s algorithm', 'slides 31–42', shortest],
  ['sat', 'P12', 'Checking circuit satisfiability', 'slides 6–11', sat],
  ['reduction', 'P12', 'Reducing a circuit to SAT', 'slides 26–32', reduction]
];
