import { equation as displayMath, fraction, notation, power, subscript } from './math-html.mjs';

const math = expression => '<span class="math">' + expression + '</span>';
const equation = expression => '<span class="proof-equation">' + math(expression) + '</span>';

function proof(id, lecture, title, reference, method, prompt, steps, criteria, mistake, supplement = false) {
  return { id, lecture, title, reference, method, prompt, steps, criteria, mistake, supplement,
    fields: [{ type: 'text', label: 'Your proof' }], maxPoints: 2 };
}

export function proofWeights(maxPoints = 2) {
  const full = Math.round(maxPoints * 100);
  const first = Math.floor(full / 4);
  const second = Math.floor((full + 2) / 4);
  return [first / 100, second / 100, (full - first - second) / 100];
}
export const proofs = [
  proof('theta-constants', 'P01', 'Formal proof of Θ notation', 'Collection, P01.1 · pp. 21–39',
    'Definition and choice of constants',
    'Prove from the definition that ' + math('f(n) = 3n² + 7n + 2 ∈ Θ(n²)') + '. State both constants and the threshold.',
    [
      'We look for ' + math('c₁, c₂ > 0') + ' and ' + math('n₀') + ' such that ' + math('0 ≤ c₁n² ≤ f(n) ≤ c₂n²') + ' for every ' + math('n ≥ n₀') + '.',
      'For every ' + math('n ≥ 1') + ' all terms are nonnegative, so ' + math('3n² ≤ f(n)') + '.',
      'For ' + math('n ≥ 1') + ' we have ' + math('n ≤ n²') + ' and ' + math('1 ≤ n²') + '. Hence ' + equation('3n² + 7n + 2 ≤ 3n² + 7n² + 2n² = 12n².'),
      'Take ' + math('c₁ = 3, c₂ = 12, n₀ = 1') + ' and apply the definition of Θ notation.'
    ], ['The condition with both positive factors and the threshold is written down.', 'The lower bound is justified.', 'The upper bound is justified, valid constants are stated, and the conclusion is drawn.'],
    'Θ needs both inequalities. The constants may differ as long as the inequalities hold for every n from the chosen threshold.'),
  proof('little-o-limit', 'P01', 'Strict bound from the limit of a quotient', 'Collection, P01.2 · pp. 31–42',
    'Limit and the definition of little-o',
    'Prove that ' + math('n log₂ n ∈ o(n²)') + '. Connect the limit you obtain to the definition of little-o.',
    [
      'For ' + math('n ≥ 2') + ' both functions are nonnegative and the denominator is positive.' + displayMath(
        fraction(['n·', subscript('log', 2), 'n'], power('n', 2)), '=', fraction([subscript('log', 2), 'n'], 'n')),
      'Consider the real variable ' + math('x → ∞') + '. Numerator and denominator both tend to infinity. Apply L’Hôpital’s rule.'
        + displayMath(subscript('lim', 'x→∞'), fraction('ln(x)', 'x·ln(2)'), '=', subscript('lim', 'x→∞'), fraction(1, 'x·ln(2)'), '= 0'),
      'The same limit therefore holds over the natural numbers. For every ' + math('c > 0') + ' there is ' + math('n₀') + ' such that the quotient is smaller than c whenever ' + math('n ≥ n₀') + '. Multiply by ' + math('n²') + ' and conclude ' + math('n log₂ n ∈ o(n²)') + '.'
    ], ['The quotient is reduced to log₂ n/n.', 'The limit 0 is derived by a valid method.', 'The limit is connected to the condition for every positive constant c.'],
    'A single choice of c is enough for O, but the proof for o must hold for every positive constant c.'),
  proof('recurrence-induction', 'P02', 'Exact recurrence by strong induction', 'Collection, P02.1 · example P02/29',
    'BC, IH, IS over powers of two',
    'Let ' + math('f(1)=1') + ' and ' + math('f(n)=2f(n/2)+1') + ' for powers of two ' + math('n ≥ 2') + '. Prove that ' + math('f(n)=2n−1') + '.',
    [
      '<strong>BC.</strong> For ' + math('n=1') + ' the right-hand side is ' + math('2·1−1=1=f(1)') + '.',
      '<strong>IH.</strong> Assume the claim holds for all smaller powers of two. For ' + math('n ≥ 2') + ' the argument ' + math('n/2') + ' belongs to that domain.',
      '<strong>IS.</strong> Use the recurrence and the IH.' + displayMath('f(n) = 2[2·', fraction('n', 2), '−1] + 1 = 2(n−1) + 1 = 2n−1'),
      'By strong induction the claim holds for every ' + math('n=2<sup>k</sup>, k≥0') + '.'
    ], ['The base case n=1 is checked.', 'The IH is applied to the smaller argument n/2 from the same domain.', 'Substitution, simplification and the final conclusion are shown.'],
    'The domain “powers of two” guarantees that every recursive argument reaches the base case exactly.'),
  proof('recurrence-log-bound', 'P02', 'Inductive upper bound O(log n)', 'Collection, P02.1 · pp. 4–31',
    'Substitution with an explicit constant',
    'For ' + math('T(1)=1') + ' and ' + math('T(n)=T(n/2)+1') + ' on powers of two, prove that ' + math('T(n) ≤ 2 log₂ n') + ' for ' + math('n ≥ 2') + '.',
    [
      '<strong>BC.</strong> ' + math('T(2)=T(1)+1=2=2 log₂ 2') + '.',
      '<strong>IH.</strong> Assume the bound for all smaller powers of two that are at least 2. For ' + math('n≥4') + ' this includes ' + math('n/2') + '.',
      '<strong>IS.</strong> ' + equation('T(n) ≤ 2log₂(n/2)+1 = 2log₂ n−1 ≤ 2log₂ n.'),
      'With threshold ' + math('n₀=2') + ' and constant ' + math('c=2') + ' we obtain ' + math('T(n)∈O(log₂ n)') + ' on the given domain.'
    ], ['The base case is n=2 and T(2)=2.', 'The IH holds at n/2 for n≥4.', 'The logarithm is split up and the chosen c and n₀ are justified.'],
    'The base case n=1 does not satisfy this inequality, since T(1)=1 while log₂ 1=0.'),
  proof('annihilator', 'P03', 'Annihilator and verification of a nonhomogeneous recurrence', 'Collection, P03.1–P03.2 · pp. 8–25, 34–71',
    'Shift operator and double root',
    'Derive and verify the closed form for ' + math('T(0)=1, T(n)=3T(n−1)+3<sup>n</sup>') + ' for ' + math('n≥1') + '.',
    [
      'The operator ' + math('L') + ' shifts the sequence forward. For the homogeneous part ' + math('Q(L)=L−3') + ', and the geometric term is annihilated by ' + math('A(L)=L−3') + ' as well.',
      'The total operator is ' + math('(L−3)²') + '. The double root 3 gives ' + math('T(n)=(c₁n+c₂)3<sup>n</sup>') + '.',
      'From ' + math('T(0)=1') + ' we get ' + math('c₂=1') + '. From the given recurrence ' + math('T(1)=3·1+3=6=3(c₁+1)') + ', so ' + math('c₁=1') + '.',
      'Verify the original relation for ' + math('n≥1') + '.' + equation('3·n·3<sup>n−1</sup>+3<sup>n</sup>=(n+1)3<sup>n</sup>.') + 'The base case and the relation are satisfied, and the relation determines each next term uniquely.'
    ], ['Both factors L−3 are determined.', 'The form for the double root and the constants are derived from the conditions.', 'The original relation and the base case are verified by substitution.'],
    'T(1) must be computed from the original recurrence. You cannot freely set it as a new base case.'),
  proof('lcs-correctness', 'P04', 'Correctness of the longest common subsequence recurrence', 'Collection, P04.3 · pp. 36–52',
    'Optimal substructure with two cases',
    'Justify the formula for ' + math('c(i,j)') + ', the length of the longest common subsequence of the prefixes ' + math('Y[1..i]') + ' and ' + math('X[1..j]') + '.',
    [
      'If one prefix is empty, the longest common subsequence has length 0. This gives the base ' + math('c(0,j)=c(i,0)=0') + '.',
      'If the last characters are equal, an optimal subsequence can be made to end with that character in both prefixes. If it ends with another character, the common character can be appended to get a longer subsequence. If it already ends with it, its last occurrences can be matched at the ends of the prefixes.',
      'Removing that last character leaves a common subsequence of the shorter prefixes. Conversely, their longest subsequence can be extended by the common character.' + equation('c(i,j)=c(i−1,j−1)+1.'),
      'If the last characters differ, at least one end stays unused. Both subproblems give feasible subsequences, so we take the larger one.' + equation('c(i,j)=max(c(i−1,j), c(i,j−1)).')
    ], ['The meaning of a cell and of the boundary values is defined.', 'The case of equal characters is explained in both directions.', 'It is explained why we take the maximum when the characters differ.'],
    'A subsequence may skip characters. When the characters differ, both shorter prefixes must be considered.'),
  proof('matrix-split', 'P04', 'Correctness of the matrix chain parenthesization recurrence', 'Collection, P04.4 · pp. 55–81',
    'Optimal substructure via the last multiplication',
    'Let matrix ' + math('Aᵢ') + ' have dimensions ' + math('pᵢ₋₁ × pᵢ') + '. Derive the recurrence for the minimum number of scalar multiplications of the product ' + math('Aᵢ…Aⱼ') + '.',
    [
      'Let ' + math('m(i,j)') + ' be the minimum number of scalar multiplications. For a single matrix ' + math('m(i,i)=0') + '.',
      'The last multiplication splits the chain into subchains ' + math('Aᵢ…Aₖ') + ' and ' + math('Aₖ₊₁…Aⱼ') + ' for some ' + math('i≤k<j') + '. If a subchain in the optimal solution is not computed at minimum cost, replace its parenthesization with a better one. The final dimensions stay the same.',
      'The results of the subchains have dimensions ' + math('pᵢ₋₁×pₖ') + ' and ' + math('pₖ×pⱼ') + ', so the last multiplication costs ' + math('pᵢ₋₁pₖpⱼ') + '.',
      'Every such split gives a feasible parenthesization, and one of them is optimal.' + equation('m(i,j)=min<sub>i≤k&lt;j</sub> {m(i,k)+m(k+1,j)+pᵢ₋₁pₖpⱼ}.')
    ], ['The state m(i,j) and the base case are defined.', 'It is shown why both subchains must be solved optimally.', 'The cost of the last multiplication and the range of the minimum are derived correctly.'],
    'The last multiplication costs pᵢ₋₁pₖpⱼ. The inner dimension depends on the split k.'),
  proof('activity-exchange', 'P05', 'Optimality of choosing activities by finish time', 'Collection, P05.1 · pp. 5–17',
    'Exchange argument and the same subproblem',
    'Prove that choosing the compatible activity with the earliest finish time yields the maximum number of activities. ' + math('sⱼ≥fᵢ') + ' holds for adjacent activities in the schedule.',
    [
      'Let ' + math('a₁') + ' be the activity with the smallest finish time and ' + math('aₖ') + ' the first activity in an arbitrary optimal schedule. If they are the same, the first choice is already optimal.',
      'If they differ, replace ' + math('aₖ') + ' with ' + math('a₁') + '. The next activity starts at ' + math('s≥fₖ≥f₁') + ', so the schedule stays compatible. The number of activities stays the same.',
      'The remaining activities with ' + math('s≥f₁') + ' form the same type of problem. Once we solve that remainder optimally, we get an optimal full schedule. Repeat the same argument until the remainder is empty.'
    ], ['The greedy first choice and the first choice of the optimal schedule are selected.', 'The exchange is justified by the finish-time inequality and preserves the number of activities.', 'The repetition of the argument on the compatible remainder is explained.'],
    'The earliest finish is not the shortest duration. The goal is the maximum number of activities.'),
  proof('huffman-optimal', 'P05', 'Optimality of the Huffman merge', 'Collection, P05.2 · pp. 19–30',
    'Leaf exchange, contraction and induction',
    'Prove that in an optimal binary prefix code the two characters of smallest weights can be siblings at the greatest depth. Explain why Huffman can merge them.',
    [
      'For at least two characters take an optimal full binary code tree. Internal nodes with one child can be removed without increasing the cost. The deepest leaf has a sibling at the same depth.',
      'Let ' + math('x,y') + ' be the two lightest characters. Move them to the deepest sibling positions by swapping with heavier or equally heavy characters. For a lighter weight a, a heavier weight b and depths ' + math('d≤D') + ', the cost change is ' + math('(b−a)(d−D)≤0') + '. So the tree can remain optimal after the swaps.',
      'Contract ' + math('x,y') + ' into a leaf of weight ' + math('f(x)+f(y)') + '. When the children are restored, the cost rises by exactly that sum. A better contracted tree would thus give a better original tree, contradicting optimality.',
      'Induction on the number of characters, with a single character as the base, justifies repeating the merge.'
    ], ['The deepest sibling leaves are justified.', 'The exchange of the lightest leaves is justified via weighted depths.', 'The exact cost difference under contraction is established and the inductive conclusion is derived.'],
    'A description of the algorithm alone is not a proof. Show why the exchange and the reduction of the problem preserve optimality.', true),
  proof('fractional-exchange', 'P05', 'Optimality of the fractional knapsack', 'Collection, P05.4 · pp. 48–57',
    'Exchange of equal mass',
    'Prove that taking items in decreasing ratio ' + math('rᵢ=vᵢ/wᵢ') + ' maximizes the value of the fractional knapsack. Assume positive weights and nonnegative values.',
    [
      'Sort the items so that ' + math('r₁≥r₂≥…≥rₙ') + '. Take an optimal solution that agrees with the greedy order for the longest time.',
      'If the first differing item i has too little mass in the optimal solution and the solution uses part of a later item j, move the same mass ' + math('Δ') + ' from j to i. The value changes by ' + math('Δ(rᵢ−rⱼ)≥0') + ' and the total mass stays the same. If the capacity is not filled, the missing mass can first be added directly.',
      'Repeat the exchanges until the share of i equals the greedy choice. This gives an optimal solution with a longer equal prefix, so the difference was not necessary. Hence the greedy order is optimal.'
    ], ['The ratio order and the first differing item are stated.', 'Exchanging the same mass preserves feasibility and does not decrease the value.', 'The conclusion covers further items and unfilled capacity.'],
    'The argument exchanges an arbitrary part of the mass. For that reason it cannot be transferred to the 0–1 problem.', true),
  proof('amortized-array', 'P06', 'Aggregate proof for table doubling', 'Collection, P06.5 · pp. 37–48',
    'Geometric sum of copies',
    'Prove that n consecutive insertions into an initially empty table cost Θ(n) in total. The initial capacity is 1, a full capacity is doubled, and writing or copying one element costs 1.',
    [
      'Each insertion writes one new element. The base cost is n.',
      'When a full capacity ' + math('2ʲ') + ' grows, we copy ' + math('2ʲ') + ' old elements. The last copied capacity ' + math('2ᵏ') + ' is strictly smaller than n, because growth needs one more insertion.',
      'If any copying happened, the total number of copies is ' + math('1+2+…+2ᵏ=2<sup>k+1</sup>−1&lt;2n') + '. If no copying happened, the sum is 0.',
      'Therefore ' + math('n≤T(n)&lt;3n') + ' for ' + math('n≥1') + '. The total is Θ(n), i.e. Θ(1) amortized per insertion.'
    ], ['The n new writes are counted.', 'The copy capacities are linked to powers of two and a sum below 2n.', 'Both bounds on the total cost and the amortized conclusion are given.'],
    'In the last insertion into a table that is just filling up, there is no copying yet.'),
  proof('counter-potential', 'P06', 'Binary counter by the potential method', 'Collection, P06.2–P06.3 · pp. 17–35',
    'Change of potential and telescoping',
    'Prove that in a counter that starts at zero an increment costs at most 2 amortized, if the cost is one per bit change. Include overflow.',
    [
      'Let ' + math('Φ(Dᵢ)') + ' be the number of ones after the i-th increment. We have ' + math('Φ(D₀)=0') + ' and all potentials are nonnegative.',
      'Let u be the number of 0→1 changes and v the number of 1→0 changes. The actual cost is ' + math('cᵢ=u+v') + ' and ' + math('ΔΦ=u−v') + '.',
      'The amortized cost is ' + equation('aᵢ=cᵢ+ΔΦ=(u+v)+(u−v)=2u≤2.') + 'Without overflow u=1, and with overflow u=0.',
      'By telescoping, ' + math('∑cᵢ=∑aᵢ−Φ(Dₙ)+Φ(D₀)≤2n') + '.'
    ], ['A nonnegative potential and its initial value are given.', 'The actual cost and the change in potential are derived.', 'aᵢ≤2 is shown and telescoping is applied.'],
    'Always take “after − before”. An increment can flip many bits and still have a small amortized cost.'),
  proof('stack-accounting', 'P06', 'PUSH, POP and MULTIPOP by the accounting method', 'Collection, P06.2 · pp. 17–24',
    'Credit per element and validity for every prefix',
    'On an initially empty stack prove that n operations PUSH, POP and MULTIPOP cost O(n) in total. A successful insertion or removal of one element costs 1.',
    [
      'We charge 2 for PUSH. One point pays for the insertion right away and one stays as credit on that element.',
      'Each POP spends the credit of the element it removes. A MULTIPOP that removes r elements spends r of their credits. We charge 0 for both operations.',
      'After every prefix the credit equals the number of elements on the stack and is therefore nonnegative. The total actual cost is at most the total charged, ' + math('2·#PUSH≤2n') + ', so it is O(n).'
    ], ['The amortized charges and the place of the credit are stated.', 'It is explained how POP and MULTIPOP are paid for.', 'Nonnegativity for every prefix is connected to the overall upper bound.'],
    'It is not enough to check the credit after the last operation. Show that it never becomes negative.'),
  proof('array-potential', 'P06', 'Cost of table insertion by the potential method', 'Collection, P06.5 · pp. 37–48',
    'Potential Φ = 2·num − size in three cases',
    'Prove that the amortized cost of an insertion is at most 3 when a full table doubles its capacity. We start with an unallocated table. Inserting and copying one element cost 1.',
    [
      'Set ' + math('Φ=2·num−size') + '. For an unallocated table Φ=0. Between expansions the load is always at least 1/2, so Φ≥0.',
      '<strong>First insertion.</strong> From (0,0) we get (1,1), so ' + math('a=1+(1−0)=2') + '. Without expansion only num grows by 1, so ' + math('a=1+2=3') + '.',
      '<strong>With expansion.</strong> From (s,s) we get (s+1,2s). We must copy s old elements and write the new one. The potential before is s and after is 2.' + equation('a=(s+1)+(2−s)=3.'),
      'By telescoping, a nonnegative final potential guarantees that n insertions actually cost at most 3n.'
    ], ['The initial and nonnegative potential are set correctly.', 'The first case and insertion without expansion are computed.', 'It is shown how the drop in potential covers the expensive copying, and the total bound is derived.'],
    'This potential is used for a sequence of insertions. For a sequence with deletions, the collection gives another, piecewise defined function.'),
  proof('hash-expectation', 'P07', 'Expected search in a chained hash table', 'Slides 14–17',
    'Expected chain length',
    'Prove that an unsuccessful CH-Search has expected time O(1+α) under uniform independent hashing, where ' + math('α=n/m') + '. The key k we search for is not stored.',
    [
      'If the chain lengths are ' + math('n₀,…,nₘ₋₁') + ', then ' + math('∑ᵢnᵢ=n') + '. The choice of slot ' + math('h(k)') + ' is uniform and independent of the chains of the keys already stored.',
      'For the given chain lengths, each of the m slots has probability ' + notation(fraction(1, 'm')) + '.'
        + displayMath('E[', subscript('n', 'h(k)'), '] =', fraction(1, 'm'), '· ∑ᵢ nᵢ =', fraction('n', 'm'), '= α'),
      'We count one slot access and a scan of the chain. The expected cost is ' + math('O(1+α)') + '. For bounded α this is O(1).'
    ], ['The uniform choice and the load factor α are stated.', 'The expectation is justified and gives n/m.', 'The slot access and the condition for expected O(1) are included.'],
    'Expected O(1) with bounded load does not guarantee constant time in the worst case.'),
  proof('skip-height', 'P07', 'Skip list height with high probability', 'Slides 30–32',
    'Promotion probability and the union bound',
    'Let a skip list contain n keys, and let each promotion succeed with probability 1/2. Prove a bound on the height that holds with high probability. The base list is level 0.',
    [
      'For a particular key to reach level h, h consecutive promotions must succeed. With independent coin flips this has probability ' + math('2<sup>−h</sup>') + '.',
      'Let H be the highest level reached by any key. It suffices that at least one of the n keys reaches h. By the union bound ' + equation('P(H≥h) ≤ ∑<sub>i=1</sub><sup>n</sup> 2<sup>−h</sup> = n·2<sup>−h</sup>.'),
      'For ' + math('h=⌈2log₂ n⌉') + ' this probability is at most ' + math('1/n') + '. Hence H=O(log n) with probability at least ' + math('1−1/n') + '.'
    ], ['The probability for a single key is derived.', 'The union bound is applied to all n keys.', 'The threshold is chosen and the decreasing probability of exceeding it is derived.'],
    'n·2⁻ʰ is an upper bound on the probability, not in general the exact probability.'),
  proof('rb-black-height', 'P08', 'Lower bound on the number of nodes of a red-black tree', 'Slides 14–16',
    'Induction on the height of the subtree',
    'Prove that the subtree rooted at x has at least ' + math('2<sup>bh(x)</sup>−1') + ' internal nodes. ' + math('bh(x)') + ' counts the black nodes after x down to a NULL leaf. For NULL, ' + math('bh(NULL)=0') + '.',
    [
      '<strong>BC.</strong> For NULL the subtree has 0 internal nodes and ' + math('2⁰−1=0') + '.',
      '<strong>IH and IS.</strong> For each child c of x, ' + math('bh(c)≥bh(x)−1') + '. A path through a black child counts the child in bh(x), while a path through a red one does not.',
      'By the IH each child subtree has at least ' + math('2<sup>bh(x)−1</sup>−1') + ' internal nodes. Add x and sum both subtrees.' + equation('1+2(2<sup>bh(x)−1</sup>−1)=2<sup>bh(x)</sup>−1.'),
      'Thus the claim holds for every subtree height.'
    ], ['The base case for NULL correctly counts zero internal nodes.', 'The difference in black height depending on the child’s color is justified.', 'Both subtrees and the subtree root are summed.'],
    'We do not count x in bh(x). We do not count NULL leaves in the number of internal nodes.'),
  proof('rb-height', 'P08', 'Upper bound on the height of a red-black tree', 'Slides 16–19',
    'Linking black height and number of nodes',
    'From ' + math('n≥2<sup>bh(x)</sup>−1') + ' and the properties of a red-black tree derive ' + math('h≤2 log₂(n+1)') + ' for the tree rooted at x.',
    [
      'On the longest path from x to a NULL leaf there cannot be two consecutive red nodes. NULL is black. Among the h nodes after x, at least ' + math('h/2') + ' are therefore black.',
      'By the black-height invariant this quantity satisfies ' + math('bh(x)≥h/2') + '. Substitute into the bound on the number of nodes.' + equation('n+1≥2<sup>bh(x)</sup>≥2<sup>h/2</sup>.'),
      'Take the base-2 logarithm. Multiply the resulting ' + math('log₂(n+1)≥h/2') + ' by 2.'
    ], ['The color invariant and the black NULL justify bh(x)≥h/2.', 'The two inequalities are joined via 2^(h/2).', 'The last logarithmic step to the required bound is shown.'],
    'Keep the expression n+1 after moving −1 over, and the factor 2 after taking the logarithm.'),
  proof('rotation-order', 'P09', 'Why a rotation preserves the order of the tree', 'Slide 9 · Self-adjusting tree',
    'Order invariance under a right rotation',
    'Let x be the left child of y. Prove that a right rotation around y preserves the binary search tree property. The keys are distinct.',
    [
      'Denote by A the left and by B the right subtree of x. Let C be the right subtree of y. Before the rotation the key order is ' + equation('A &lt; x &lt; B &lt; y &lt; C.') + 'The notation means that every key in the marked subtree lies in the shown interval.',
      'After the rotation x is the local root, y is its right child, and B becomes the left subtree of y. A stays to the left of x and C to the right of y.',
      'Every key of B is still between x and y, so attaching B is correct. The inorder traversal gives the same sequence ' + math('A, x, B, y, C') + ' and the set of keys relative to the rest of the tree is the same as before.'
    ], ['All three subtrees and their intervals are labeled.', 'The new place of the middle subtree B is described.', 'It is justified that both the local order and the connection to the rest of the tree are preserved.'],
    'If you forget to move B, you no longer preserved all the nodes.', true),
  proof('btree-capacity', 'P09', 'Maximum capacity of a B-tree of a given height', 'Slides 50–51',
    'Counting by levels and a geometric sum',
    'Derive that a B-tree of order m and height h can hold at most ' + math('m<sup>h+1</sup>−1') + ' keys. The root is at level 0.',
    [
      'At level 0 there is one node. Each node has at most m children, so level i has at most ' + math('mⁱ') + ' nodes.',
      'Each node holds at most ' + math('m−1') + ' keys. Carry out the sum over all levels from 0 to h.',
      'The overall maximum is ' + equation('(m−1)·∑<sub>i=0</sub><sup>h</sup> mⁱ = (m−1)·(m<sup>h+1</sup>−1)/(m−1)=m<sup>h+1</sup>−1.') + 'A completely full tree of the given height reaches the bound.'
    ], ['The maximum number of nodes per level is determined.', 'The factor m−1 comes from distinguishing nodes and keys.', 'The geometric sum is computed correctly and the equality is described.'],
    'Multiply by the number of keys per node, m−1. The number of children can be m.'),
  proof('union-height', 'P10', 'Logarithmic height of a disjoint-set tree', 'Slides 19–21',
    'Strong induction with union by size',
    'Prove that the height of a tree with n nodes is at most ' + math('log₂ n') + ' when, in every union, the root of the smaller tree is attached below the root of the larger.',
    [
      '<strong>BC.</strong> For one node the height is ' + math('0=log₂ 1') + '. For two nodes the height is ' + math('1=log₂ 2') + '.',
      '<strong>IH.</strong> Assume the bound for all smaller trees. Let ' + math('T=T₁∪T₂') + ', where ' + math('|T₂|≤|T₁|') + '. The root of T₂ becomes a child of the root of T₁.',
      '<strong>IS.</strong> The height is ' + math('δₜ=max(δₜ₁,δₜ₂+1)') + '. The first term is at most ' + math('log₂|T₁|≤log₂ n') + '.',
      'The second term is at most ' + math('log₂|T₂|+1≤log₂(n/2)+1=log₂ n') + '. Hence their maximum is also at most ' + math('log₂ n') + '.'
    ], ['The base case is checked and the IH is set up.', 'The maximum is written down, with the height growing only for the smaller tree.', '|T₂|≤n/2 is used and both terms are bounded.'],
    'When the height in the smaller tree grows by 1, the size of the set at least doubles at the same time.'),
  proof('mst-cut', 'P10', 'Why a light crossing edge is safe', 'Slides 56–57',
    'Exchange argument on a cycle of the minimum spanning tree',
    'Let A be contained in some minimum spanning tree. Prove that the lightest edge e across the partition ' + math('(S,V−S)') + ' is safe for A if no edge of A crosses the partition.',
    [
      'Take a minimum spanning tree T that contains A. If e is in T, the claim holds. Otherwise adding e to T creates a unique cycle.',
      'The rest of the path in that cycle connects the endpoints of e, so it too must cross the partition. Choose its edge f that crosses. Since the partition respects A, ' + math('f∉A') + '.',
      'Removing f gives the spanning tree ' + math('T′=T+e−f') + ', which contains ' + math('A∪{e}') + '. Since ' + math('w(e)≤w(f)') + ', we have ' + math('w(T′)≤w(T)') + '.',
      'From the minimality of T it follows that T′ is also a minimum spanning tree. By definition, e is safe for A.'
    ], ['A minimum tree containing A is taken and the cycle is justified.', 'Another crossing edge f outside A is found.', 'The exchange preserved connectivity, the set A and the minimum total weight.'],
    'The lightest edge may have the same weight as the replaced edge. The condition w(e)≤w(f) is sufficient.', true),
  proof('graph-traverse', 'P11', 'Correctness of graph traversal and parent edges', 'Slides 12–13',
    'Induction on the number of edges and the link to the source',
    'Prove that Traverse(s) marks every node of a connected undirected graph exactly once and that the parent edges form a spanning tree.',
    [
      'A mark is placed only on a previously unmarked node, so every marked node is marked at most once. The source s is marked at the start.',
      'For v≠s take a shortest path measured by the number of edges and its predecessor u. By induction u gets marked. The algorithm then puts (u,v) into the bag. When that edge is taken out, v is either already marked or we mark it now.',
      'Every v≠s gets exactly one parent, marked before it. The sequence of parents leads to earlier marked nodes and ends in s. So we get a connected graph with exactly ' + math('|V|−1') + ' edges, hence a spanning tree.'
    ], ['Marking at most once is justified.', 'Induction with the predecessor u guarantees that every reachable node is marked.', 'The parent edges preserve connectivity to the source and there are exactly |V|−1 of them.'],
    'In a disconnected graph one call covers only the component of the source s.'),
  proof('bellman-phases', 'P11', 'Phase invariant of the Bellman–Ford algorithm', 'Slides 44–48',
    'Induction on the number of passes over the edges',
    'Prove that after i complete passes over all edges ' + math('dist(v)') + ' is at most the weight of the shortest path from s to v with at most i edges. For the conclusion about the final result assume that no negative cycle is reachable from s.',
    [
      '<strong>BC.</strong> Before the passes ' + math('dist(s)=0') + ', and for all other nodes ' + math('dist(v)=∞') + '. These are the best distances with at most 0 edges.',
      '<strong>IH and IS.</strong> A path with at most i−1 edges is already covered by the previous pass, and distances never increase. For a path with i edges the last edge is (u,v). At the start of the pass ' + math('dist(u)') + ' is at most the weight of its prefix of i−1 edges.',
      'In the i-th pass we consider (u,v), and after that ' + math('dist(v)≤dist(u)+w(u,v)') + ', which gives the required bound. Every finite value is the weight of some real path, so the lower bound for it is the real shortest distance.',
      'Without a reachable negative cycle there is an optimal simple path with at most ' + math('|V|−1') + ' edges. The two bounds then coincide.'
    ], ['Correct initialization for the zeroth pass.', 'The prefix with i−1 edges and the relaxation of the last edge are used.', 'The real path and the termination after |V|−1 passes are justified.'],
    'In an implementation that updates distances in place, one pass sometimes covers a longer path too. The invariant therefore uses ≤, not equality.'),
  proof('floyd-recursion', 'P11', 'Correctness of the Floyd–Warshall recurrence', 'Slides 66–68',
    'Induction on the set of allowed intermediate nodes',
    'Derive the recurrence ' + math('dist(u,v,r)') + ' for the shortest path whose intermediate nodes come from ' + math('{1,…,r}') + '. Assume there are no negative cycles.',
    [
      'For r=0 there are no intermediate nodes. The distance is the weight of the lightest direct edge, or ∞ when there is no edge. For u=v the empty path has weight 0.',
      'We can take an optimal path without repeated nodes. If it does not pass through r as an intermediate node, all its intermediate vertices belong to ' + math('{1,…,r−1}') + '.',
      'If it passes through r, split it into u→r and r→v. Both subpaths have only previously allowed intermediate nodes. Joining their optimal solutions gives a candidate. Choose the better of the two cases.' + equation('dist(u,v,r) = min{dist(u,v,r−1), dist(u,r,r−1)+dist(r,v,r−1)}.'),
      'Repeating for every r we obtain the shortest distances with all nodes allowed.'
    ], ['The base with the direct edge and the empty path is stated.', 'Both cases for r are explained.', 'Both subproblems and the minimum are written correctly.'],
    'In the candidate through r both subpaths use r−1 as the third argument.'),
  proof('clique-in-np', 'P12', 'Proof that the clique problem is in NP', 'Slides 12–15',
    'Certificate for YES and polynomial verification',
    'For a simple undirected graph G prove that the question whether there is a clique of k nodes is in NP.',
    [
      'The YES certificate is a list of k nodes. Check ' + math('k≤|V|') + ', membership in V and that all listed nodes are pairwise distinct.',
      'Check whether there is an edge between every unordered pair. The verification accepts exactly the lists that form a clique of the given size.',
      'There are ' + notation(fraction('k(k−1)', 2)) + ' pairs. With an adjacency matrix the verification takes polynomial time, and building the matrix from the standard graph representation is also polynomial. The length of the certificate is polynomial in the input size, so the problem is in NP.'
    ], ['The certificate and its valid size are described.', 'Membership, distinctness and all pairwise connections are checked.', 'The polynomial length of the certificate and the polynomial verification time are justified.'],
    'For membership in NP you verify an offered clique. You do not need to show that you can find a clique in polynomial time.'),
  proof('sat-reduction', 'P12', 'Circuit satisfiability ≤ₚ SAT', 'Slides 27–32',
    'Polynomial construction and equivalence of YES instances',
    'Show a reduction from Boolean circuit satisfiability to formula satisfiability SAT. Then explain how NP-hardness of SAT follows and what else is needed for NP-completeness.',
    [
      'Keep the input variables of the circuit and assign an output variable y to every gate. Add a constraint tying y to its inputs, e.g. ' + math('y ⇔ (a∧b)') + '. Join all constraints with a conjunction and add the output variable to it. This requires the output to be 1.',
      'If the circuit has an input that gives 1, fill in all intermediate values by actually evaluating the circuit. All constraints of the formula are then true.',
      'If the formula has a satisfying assignment, the gate constraints force the intermediate values to match the circuit’s computation, from the inputs toward the output. The final constraint guarantees output 1.',
      'The construction is polynomial because there is one local constraint per gate. A known NP-hard problem has been reduced to SAT, so SAT is NP-hard. A given assignment can be verified by evaluating the formula in polynomial time, so SAT is also in NP. Hence SAT is NP-complete.'
    ], ['A formula with intermediate values and an output constraint is built.', 'Both directions of the equivalence are proved.', 'Polynomiality, the correct direction of NP-hardness and the membership of SAT in NP are shown.'],
    'For NP-hardness of SAT we reduce a known hard problem to SAT. The opposite direction does not give the required conclusion.')
];

export const proofsById = new Map(proofs.map(item => [item.id, item]));
