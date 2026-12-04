import { seeded, single } from './problem-format.mjs';
import { extraTheory } from './theory-extra.mjs';
import { theoryScenarios } from './theory-scenarios.mjs';

// Each entry contains a topic, reference, question, correct answer, three distractors, a hint and an explanation.
const byLecture = {
  P01: [
    ['Asymptotic notation', '§ P01.1', 'What must be shown for f(n) ∈ O(g(n))?', 'There exist c > 0 and n₀ such that 0 ≤ f(n) ≤ c·g(n) for every n ≥ n₀.', [
      'For every c > 0 with the same n₀ it holds that f(n) < c·g(n).',
      'There exist c > 0 and n₀ such that c·g(n) ≤ f(n) for every n ≥ n₀.',
      'The ratio f(n)/g(n) must tend to zero.'
    ], 'A single upper bound is required after some threshold.', 'Choose one positive constant c and a threshold n₀. Beyond the threshold f stays below c·g.'],
    ['Asymptotic notation', '§ P01.1', 'Which combination gives Θ(g(n))?', 'Both O(g(n)) and Ω(g(n)) at the same time.', ['Both o(g(n)) and Ω(g(n)) at the same time.', 'O(g(n)) alone is enough.', 'Ω(g(n)) alone is enough.'],
      'A tight bound limits the growth from both sides.', 'Θ means that the same function has both an upper and a lower asymptotic bound of order g.'],
    ['Asymptotic ratio', '§ P01.2', 'If f and g are positive for large n and f(n)/g(n) → +∞, which strict bound follows?', 'f(n) ∈ ω(g(n)).', ['f(n) ∈ o(g(n)).', 'f(n) ∈ Θ(g(n)).', 'f(n) ∈ O(g(n)).'],
      'Over time the ratio exceeds any fixed positive constant.', 'For every c > 0, beyond some threshold f/g > c. This is the condition for ω.'],
    ['Asymptotic notation', '§ P01.1–2', 'Which example shows that f ∈ O(g) does not imply f ∈ o(g)?', 'f(n) = n, g(n) = n.', ['f(n) = 1, g(n) = n.', 'f(n) = n, g(n) = n².', 'f(n) = log₂ n, g(n) = n.'],
      'Look for a ratio bounded from above that does not tend to zero.', 'For f(n) = g(n) = n the ratio is 1. That gives O, while little o requires a ratio tending to zero.'],
    ['Logarithms', '§ P01.3', 'What does the notation log²n mean in the problem collection?', '(log₂ n)²', ['log₂ n', 'log₄ n', 'log₂(n²)'],
      'Distinguish the exponent above log from the base below.', 'In the lectures log denotes log₂. The superscript 2 squares the whole result of the logarithm.'],
    ['Code analysis', '§ P01.4', 'Which computation reveals the redundant number when each number 1,…,n appears once and one appears twice?', 'Sum of the input − n(n+1)/2', ['Sum of the input − n', 'Sum of the input / n', 'n(n+1)/2 − sum of the input'],
      'Compare the actual sum with the sum if every number appeared only once.', 'The regular sum is n(n+1)/2. The remaining surplus equals the second occurrence of the redundant number.']
  ],
  P02: [
    ['Master theorem', '§ P02.3', 'Which two expressions are compared in the form of the master theorem for T(n) = aT(n/b) + f(n) from the lectures?', 'a·f(n/b) and f(n).', ['a·f(n) and f(n/b).', 'T(n) and f(n/b).', 'a·T(n/b) and T(n).'],
      'Compare the non-recursive work of the root with that of all nodes on the next level.', 'At the root the cost is f(n). The next level has a subproblems, each with cost f(n/b).'],
    ['Master theorem', '§ P02.3', 'What does the middle case mean in the form of the master theorem from the slides?', 'a·f(n/b) = f(n) for sufficiently large n.', ['The ratio a·f(n/b)/f(n) ever exceeds 1.', 'The ratio a·f(n/b)/f(n) tends to 0.', 'It is enough that the ratio a·f(n/b)/f(n) tends to 1.'],
      'Check whether the condition is exact equality or only a limit.', 'The middle case in this form uses equality. A limit of 1 alone may require a tree or substitution.'],
    ['Recursion tree', '§ P02.2', 'How many subproblems are there on the i-th full level of the tree for T(n) = aT(n/b) + f(n)?', 'aⁱ', ['bⁱ', 'a·i', 'n/bⁱ'],
      'Each node produces a children. The root is on level zero.', 'It starts with one node. Each full level multiplies the number of nodes by a, so there are aⁱ of them.'],
    ['Mathematical induction', '§ P02.1', 'What is the correct order when proving a formula for a recurrence by strong induction?', 'Check the base cases, assume the claim for smaller indices, substitute it in the step for n.', [
      'Substitute the claim for n into itself, then check only the conclusion.',
      'Check several consecutive values and conclude for all larger indices.',
      'Assume the claim for larger indices and skip the base cases.'
    ], 'Shorter recursive calls rely on cases already proven.', 'The base cases start the proof. In the step, smaller arguments are replaced by an expression justified by the induction hypothesis.'],
    ['Recursion tree', '§ P02.2', 'If the cost of each full level is Θ(n) and there are Θ(log n) levels, what is the sum of these costs?', 'Θ(n log n)', ['Θ(n)', 'Θ(log n)', 'Θ(n²)'],
      'Add up all levels of the same order of cost.', 'Θ(log n) levels, each with cost of order n, give a total cost of order n log n.'],
    ['Master theorem', '§ P02.2–3', 'Which recurrence has the form aT(n/b) + f(n) directly?', '3T(n/2) + n²', ['T(n/3) + T(2n/3) + n', 'T(n−1) + T(n−2) + 1', '2T(√n) + n'],
      'All recursive calls must have the same size n/b with a fixed b.', 'Only 3T(n/2) + n² has three equal calls of size n/2 and f(n) = n².']
  ],
  P03: [
    ['Shift operator', '§ P03.1', 'If T = ⟨T₀,T₁,T₂,…⟩, what does LT give?', '⟨T₁,T₂,T₃,…⟩', ['⟨0,T₀,T₁,…⟩', '⟨2T₀,2T₁,2T₂,…⟩', '⟨T₂,T₃,T₄,…⟩'],
      'The shift L takes the next value in the sequence.', 'LT at index n contains Tₙ₊₁. Two consecutive shifts would give L²T.'],
    ['Annihilators', '§ P03.1', 'Which solution form corresponds to the factor (L−3)² with no other factors?', '(c₁n + c₂)·3ⁿ', ['c₁·3ⁿ + c₂·2ⁿ', '(c₁n² + c₂)·3ⁿ', 'c₁·6ⁿ + c₂'],
      'A double root allows a polynomial of degree 1 in front of the power.', 'The root 3 gives 3ⁿ. Multiplicity 2 gives two terms c₁n·3ⁿ and c₂·3ⁿ.'],
    ['Annihilators', '§ P03.2', 'Which operator annihilates the non-homogeneous term n·2ⁿ?', '(L−2)²', ['L−2', '(L−1)²', 'L²−2'],
      'The base of the power gives the root. The degree of the polynomial determines the multiplicity.', 'One factor L−2 lowers the degree from 1 to 0. The second annihilates the remaining constant multiple of 2ⁿ.'],
    ['Initial conditions', '§ P03.2', 'What to do if applying the annihilator increases the order of the recurrence and more initial values are needed?', 'Compute them from the original recurrence.', ['Set all additional values to 0.', 'Copy the last given value.', 'Assign them arbitrarily and then check the leading term.'],
      'The enlarged operator yields more candidates than the original recurrence.', 'The original recurrence and the given initial values determine all further values needed for the constants.'],
    ['Expansion into a sum', '§ P03.3', 'Which expansion is correct for T(n) = T(n−1) + 1/n with T(0) = 1?', '1 + Σ from j=1 to n (1/j)', ['Σ from j=1 to n (1/j)', '1 + Σ from j=2 to n (1/j)', '1 + n·(1/n)'],
      'Each decrease of the argument yields a new summand. Keep T(0).', 'First 1/n is added, then 1/(n−1) down to 1/1, and T(0) = 1 remains.'],
    ['Variable transformation', '§ P03.4', 'If we introduce n = 2ⁱ and t(i) = T(2ⁱ), how is T(√n) written?', 't(i/2)', ['t(i−1)', 't(√i)', 't(i) / 2'],
      'The square root halves the exponent in the power of 2.', '√(2ⁱ) = 2^(i/2). The argument of the transformed function is therefore i/2.']
  ],
  P04: [
    ['String alignment', '§ P04.2', 'What does E(i,j) denote in alignment?', 'The edit distance between the prefixes of lengths i and j.', [
      'The number of columns of every optimal alignment.',
      'The number of mismatched characters on the diagonal only.',
      'The length of the common subsequence of the prefixes.'
    ], 'The indices determine how many initial characters of both strings we consider.', 'E(i,j) stores the smallest total cost of changes between those two prefixes.'],
    ['String alignment', '§ P04.2', 'In the formula for E(i,j), how much does the diagonal add for two equal characters?', 'Cost 0 and one alignment column.', ['Cost 0 and zero alignment columns.', 'Cost 1 and one alignment column.', 'Cost 1 and two alignment columns.'],
      'Distinguish the cost of a move from the number of positions in the aligned strings.', 'A match is free. It still aligns those two characters in one column.'],
    ['String alignment', '§ P04.2', 'How much does the tabular algorithm for optimal alignment of strings of lengths m and n cost?', 'Θ(mn) time.', ['Θ(m+n) time.', 'Θ(min(m,n)) time.', 'Θ(log m + log n) time.'],
      'Count the inner cells and the work per cell.', 'The table has m·n inner cells. In each, the smallest of three candidates is chosen in constant time.'],
    ['Longest common subsequence', '§ P04.3', 'What does it mean for a sequence to be a common subsequence of two strings?', 'It appears in the same order in both, possibly with skips.', ['It must appear contiguously in both.', 'It is enough that the characters appear in arbitrary order.', 'It must always start with the first character of both strings.'],
      'Order of characters and adjacency are two different conditions.', 'A subsequence preserves relative order while allowing characters between the chosen ones to be omitted.'],
    ['Longest common subsequence', '§ P04.3', 'In LCS, if the last characters of two prefixes differ, how is c(i,j) obtained?', 'max{c(i−1,j), c(i,j−1)}', ['min{c(i−1,j), c(i,j−1)}', 'c(i−1,j−1) + 1', 'c(i−1,j) + c(i,j−1)'],
      'Keep the better of the two attempts that each shorten one prefix by one.', 'Two different last characters add no common character. Choose the larger result after omitting one of them.'],
    ['Optimal parenthesization', '§ P04.4', 'What are we trying to minimize by parenthesizing a matrix product?', 'The number of scalar multiplications.', ['The number of matrices in the result.', 'The number of elements of the final matrix.', 'The largest dimension of a given matrix.'],
      'The order of computation changes the dimensions of intermediate results.', 'Products are associative. Parentheses can change the cost of the intermediate step p·q·r without changing the final matrix.']
  ],
  P05: [
    ['Activity selection', '§ P05.1', 'Which criterion gives the optimal number of compatible activities?', 'Earliest finish among the currently compatible ones.', ['Earliest start among the currently compatible ones.', 'Shortest duration among the currently compatible ones.', 'Latest finish among the currently compatible ones.'],
      'Try to leave as much time as possible for everything that follows.', 'The earliest finish can replace the first activity of an optimal schedule without losing later activities.'],
    ['Huffman code', '§ P05.2', 'Which nodes does one step of the Huffman procedure merge?', 'The two currently with the smallest weight.', ['The two currently with the largest weight.', 'Only two original leaves.', 'The lightest and the heaviest node.'],
      'The priority queue extracts the minimum every time.', 'Extract two minima, create a parent whose weight equals their sum and return it to the queue.'],
    ['Huffman code', '§ P05.2', 'What does δᵢ represent in the cost C = Σ fᵢδᵢ?', 'The depth of the leaf of symbol i, that is, the length of its code.', ['The frequency of symbol i.', 'The weight of the parent of symbol i.', 'The number of distinct codes of length i.'],
      'The code of a leaf is read as the path from the root.', 'Each edge on the path adds one bit. The number of edges to the leaf is δᵢ.'],
    ['Huffman code', '§ P05.2', 'What stays the same when tied weights are resolved differently in the Huffman algorithm?', 'The minimal total cost C.', ['The code of each individual symbol.', 'The exact order of the leaves.', 'The depth of each individual symbol.'],
      'Two different optimal trees may have different code assignments.', 'The choice among equal weights does not change the minimal sum Σ fᵢδᵢ. Individual codes may differ.'],
    ['0–1 knapsack', '§ P05.3', 'In the 0–1 knapsack, to which row of the DP table do we move after taking item i?', 'To row i−1 with remaining capacity j−wᵢ.', ['To row i with capacity j−wᵢ.', 'To row i−1 with capacity j+wᵢ.', 'To the same row i with the same capacity j.'],
      'Each item can be taken at most once.', 'After taking it, only the first i−1 items remain and the capacity is reduced by the weight wᵢ.'],
    ['Fractional knapsack', '§ P05.4', 'Which greedy criterion is used for the fractional knapsack?', 'Descending ratio of value to weight vᵢ/wᵢ.', ['Descending order of value vᵢ.', 'Ascending order of weight wᵢ.', 'Ascending ratio of value to weight vᵢ/wᵢ.'],
      'An item can also be taken partially. You look at value per unit of capacity.', 'Take the most value per unit of weight. From the last item take the fraction that fits.']
  ],
  P06: [
    ['Amortized analysis', '§ P06.1', 'What does the aggregate method give if the total cost of n operations is at most T(n)?', 'An amortized upper bound T(n)/n per operation in the sequence.', ['The actual cost T(n)/n for each individual operation.', 'The expected cost for a randomly chosen input.', 'The worst-case cost of an individual operation equal to T(n)/n.'],
      'Distribute the total cost of the sequence over its operations.', 'The aggregate gives an upper bound per operation in the amortized sense. An individual expensive operation may cost more.'],
    ['Accounting method', '§ P06.2', 'Which condition must the credits satisfy in the accounting method?', 'The total credit is nonnegative after every prefix of operations.', ['The total credit must be nonnegative only at the end.', 'Each operation has equal actual and charged cost.', 'The charge of each operation must be greater than its actual cost.'],
      'The saved credit must already be available at the moment of payment.', 'Nonnegativity of the credit in every prefix guarantees that the charges so far cover all actual costs.'],
    ['Potential method', '§ P06.3', 'Which formula gives the amortized cost aᵢ?', 'cᵢ + Φᵢ − Φᵢ₋₁', ['cᵢ − Φᵢ + Φᵢ₋₁', 'cᵢ + Φᵢ + Φᵢ₋₁', 'Φᵢ − cᵢ'],
      'The change in potential from before to after is added to the actual cost.', 'The new potential is Φᵢ, the old one Φᵢ₋₁. When the potential drops, the released potential lowers the amortized cost.'],
    ['Potential method', '§ P06.3', 'For a stack with Φ(S) = |S|, why does MULTIPOP removing r elements have amortized cost 0?', 'The actual cost is r and the potential decreases by r.', ['The actual cost is 0 because it is a single command.', 'The potential increases by r and the actual cost is r.', 'The potential stays the same because it is the same structure.'],
      'The potential is the number of elements before and after.', 'Removing r elements costs r. The change in potential is −r, so r + (−r) = 0.'],
    ['Dynamic table', '§ P06.5', 'Why is the total cost of n insertions into a doubling dynamic table Θ(n)?', 'With n writes, the geometric sum of copies is less than 2n.', ['Because no insertion costs more than one operation.', 'The same number of elements is copied at every insertion.', 'The number of copies is Θ(n log n), so writing dominates.'],
      'Capacities 1, 2, 4, … are copied only when expanding.', 'It takes n writes, and all old capacities from 1 up to the last one smaller than n add up to less than 2n.'],
    ['Dynamic table', '§ P06.6', 'What is the reason for the shrinking threshold at about 1/4 fullness?', 'The gap from the expansion threshold reduces frequent alternating copying.', ['Then all elements can be kept without any copying.', 'The actual cost of every deletion thereby becomes 1.', 'The table then always stays exactly half full.'],
      'Think about what would happen if a few insertions and deletions kept crossing the same threshold.', 'With separate thresholds, enough operations must pass between capacity changes to pay for the next copy.']
  ],
  P07: [
    ['Chained hashing', 'slide 13–14', 'Where does CH-Insert(T,x) insert x on a collision?', 'At the head of the linked list T[h(key(x))].', ['At the end of the linked list T[h(key(x))].', 'Into the first free slot after T[h(key(x))].', 'Into the previous slot T[h(key(x))−1].'],
      'A collision is resolved by a list within the same slot.', 'All elements mapped to the same slot share a list. CH-Insert adds x at its head.'],
    ['Load factor', 'slide 14–17', 'What does α = n/m mean in chained hashing?', 'The average number of elements per slot.', ['The percentage of occupied slots.', 'The longest list in the table.', 'The maximum number of slots for a single value.'],
      'n is the number of keys and m the number of slots.', 'The number of all elements divided by the number of slots gives the average list length. α can be greater than 1.'],
    ['Chained hashing', 'slide 15–17', 'What is the worst case for CH-Search?', 'All keys map to one slot, so the search may take Θ(n).', [
      'Each key is in a separate slot, so the search takes Θ(n).',
      'Slots are evenly filled, so every search takes Θ(log n).',
      'An empty slot means that all lists must be examined.'
    ], 'CH-Search examines only the list h(k). How can it be the longest?', 'If all n keys end up in the same list, the sought key may be last or absent.'],
    ['Hash function', 'slide 18–19', 'What does hashing by division remainder look like?', 'h(k) = k mod m', ['h(k) = m mod k', 'h(k) = k/m', 'h(k) = (k + m) / 2'],
      'Indices go from 0 to m−1.', 'The remainder of dividing the key k by the number of slots m gives a valid index.'],
    ['Skip list', 'slide 22, 27', 'What holds for every key in a skip list?', 'The key is in L₁, and copies on higher lists depend on the outcomes.', ['The key is in only one randomly chosen list.', 'The key must always be in L₁ and L₂.', 'The key exists only on the highest list it has reached.'],
      'Insertion starts before the first call of rand().', 'The bottom list L₁ contains all keys. Each consecutive success adds a copy one level higher.'],
    ['Skip list', 'slide 24–25, 35', 'Where does searching in a skip list start?', 'At the head of the highest list.', ['At the end of the lowest list.', 'At the head of the lowest list.', 'At the last key of the highest list.'],
      'The search first uses the longest skips.', 'It starts on the highest list. The search descends when a move to the right would pass the sought key.']
  ],
  P08: [
    ['Traversal of an ordered tree', 'slide 6–8', 'What does INORDER() output after traversing the first subtree of an ordered tree?', 'The root, then the other subtrees in order.', ['All other subtrees, with the root at the end.', 'The root, then the other subtrees in reverse order.', 'Only the first node of each following subtree.'],
      'For an ordered tree the definition on the slide also holds when the root has more than two children.', 'INORDER traverses T₁, outputs the root, then traverses T₂,…,Tₖ in turn.'],
    ['Level and height', 'slide 6–7', 'How is the level of a node defined?', 'By the number of edges from the root to the node.', ['By the number of edges from the node to its deepest leaf.', 'By the number of its children.', 'By the number of nodes on its level.'],
      'The level of the root is 0.', 'The level measures the path from the root downward. The height looks at the opposite part, from the node to the farthest leaf.'],
    ['Red-black invariants', 'slide 14–15', 'What holds for a red node in a red-black tree?', 'Both its children are black, including NULL leaves.', ['Both its children are red.', 'At least one child must be red.', 'Every descendant of it must be black.'],
      'The RI forbids a link between two red nodes.', 'The immediate child of a red node must be black. At greater distance red descendants may appear again.'],
    ['Red-black invariants', 'slide 14–16', 'What does the BHI require?', 'From a given node to each of its leaves the number of black nodes is equal.', [
      'Every path from the root to a leaf has the same length.',
      'Every level has equally many red and black nodes.',
      'The left and right subtrees always have the same number of nodes.'
    ], 'The BHI concerns one color and paths from a given node.', 'The black height is equal on all paths from the same node to NULL descendants. Total lengths may differ.'],
    ['Red-black insertion', 'slide 22–24', 'In bottom-up insertion, what is done immediately if P and U are red?', 'Color P and U black, and G red.', ['Color P black, and leave U and G as they are.', 'Color x black and rotate with P immediately.', 'Color G black, and P and U red.'],
      'P is the parent, U the uncle, G the grandparent. You are in case 2.', 'Case 2 resolves the conflict by recoloring. After P and U become black, the fix continues toward the root at G if needed.'],
    ['Height of a red-black tree', 'slide 16–19', 'Which upper bound on the height h for n nodes does the theorem from the slide give?', 'h ≤ 2 log(n + 1)', ['h ≤ log(n + 1) for every such tree', 'h ≥ 2 log(n + 1)', 'h ≤ log log(n + 1)'],
      'At least about half of the nodes on a path are black.', 'From bh(x) ≥ h/2 and n ≥ 2^bh(x) − 1 it follows that n + 1 ≥ 2^(h/2), so h ≤ 2 log(n + 1).']
  ],
  P09: [
    ['Self-adjusting', 'slide 13, 18', 'What happens after a successful SPLAY(K,T)?', 'The node with key K becomes the root, and the tree remains a BST.', [
      'K becomes the root, and the BST order may be violated.',
      'K stays in place, and all nodes on the path swap color.',
      'The parent of K becomes the root, and K remains its child.'
    ], 'SPLAY uses rotations that preserve the order of keys.', 'The found key is lifted to the root by self-adjusting operations. Rotations do not change the order of keys.'],
    ['Self-adjusting', 'slide 15–17', 'Which rotations are needed when x is the right child of a father who is the left child of the grandfather?', 'Left around the father, then right around the grandfather.', ['Right around the father, then left around the grandfather.', 'Two right rotations in the same direction.', 'A single left rotation around the grandfather.'],
      'The directions of the links between x, father and grandfather differ.', 'First a left rotation lifts x above the father. Then a right rotation lifts x above the grandfather.'],
    ['Self-adjusting', 'slide 20–21', 'What is the procedure for inserting a new key into a self-adjusting tree?', 'Insert it by the BST rules, then perform SPLAY.', ['Set it as the root before any key comparison.', 'Insert it at the bottom and perform only one recoloring.', 'Perform SPLAY on the root, then insert the key without rotations.'],
      'The first step preserves order, the second adjusts the shape.', 'An ordinary BST insertion gives a valid position. SPLAY then brings the new key to the root.'],
    ['B-tree', 'slide 34', 'What holds for the leaves of the B-tree from the slides?', 'All leaves have the same depth.', ['Leaves may be at all depths.', 'Each leaf has exactly m−1 keys.', 'All leaves must be children of the root.'],
      'Look for the condition that ensures all paths from the root to the leaves are equally long.', 'Equal depth of all leaves allows a predictable number of levels when searching.'],
    ['B-tree', 'slide 34', 'What is the maximum allowed number of keys in a leaf of a B-tree of order m?', 'm−1', ['m', '⌊m/2⌋', 'm+1'],
      'In an internal node the number of keys is one less than the number of children.', 'The slide for a leaf explicitly gives at most m−1 keys. ⌊m/2⌋ is the minimum for non-root nodes.'],
    ['B-tree', 'slide 36–42', 'What happens to the middle key when splitting an overfull leaf?', 'It moves to the parent, and the remaining keys form two leaves.', [
      'It stays copied in both new leaves.',
      'It moves only to the right leaf, and the parent does not change.',
      'It is deleted from both the parent and the leaves.'
    ], 'The middle key separates the two halves.', 'The parent receives the separator key. If it too becomes overfull, the same procedure continues toward the root.']
  ],
  P10: [
    ['Disjoint sets', 'slide 4–5', 'What does Find-Set(x) return?', 'The representative of the set to which x belongs.', ['The size of the set to which x belongs.', 'A new singleton {x}.', 'All sets that contain an element different from x.'],
      'Each set has a distinguished representative that is its member.', 'Find-Set identifies a set through its representative. Make-Set creates a new singleton.'],
    ['Disjoint sets', 'slide 12–13', 'In the plain tree implementation from the slide, what does Union(x,y) do after finding the representatives?', 'Sets parent(yRep) = xRep.', ['Sets parent(y) = x and leaves yRep as the root.', 'Sets parent(xRep) = y and removes both sets.', 'Changes parent for every member of the first set to y.'],
      'The pseudocode changes only the link of one representative.', 'The available pseudocode attaches the root of set y beneath the root of set x.'],
    ['Path compression', 'slide 33–35', 'What does path compression change after PC-Find-Set(x)?', 'The nodes on the path start pointing directly to the found representative.', [
      'Every node in the entire forest starts pointing to the same root.',
      'The representative becomes x regardless of the old root.',
      'All nodes on the path receive a new representative from another set.'
    ], 'Follow the return from the recursive call Parent(x).', 'PC-Find-Set first finds the root, then on the way back sets the parent values for the nodes on the searched path.'],
    ['Minimum spanning tree', 'slide 46–49', 'What is minimized in the weighted MST problem?', 'The sum of the edge weights of the spanning tree.', ['The sum of distances from a chosen root.', 'The maximum depth of the spanning tree.', 'The number of nodes of the spanning tree.'],
      'All vertices of the graph must be covered. The goal follows the function w(T).', 'A spanning tree covers all nodes without cycles. Among such trees we choose the one with the smallest total weight.'],
    ['Kruskal algorithm', 'slide 59–60', 'When does Kruskal accept the next edge (u,v) from the ascending order?', 'When Find-Set(u) and Find-Set(v) give different representatives.', [
      'When Find-Set(u) and Find-Set(v) give the same representative.',
      'When both endpoints are already in the same tree growing from the initial root.',
      'When one endpoint is the node of smallest degree.'
    ], 'An accepted edge must connect two components.', 'If the endpoints are in the same set, the edge would close a cycle. Otherwise the edge is added and the sets are merged.'],
    ['Prim algorithm', 'slide 65–68', 'How does the set of chosen edges A grow in Prim algorithm?', 'As a single tree, via the lightest edge from the tree to a node outside it.', [
      'As a forest that accepts the globally lightest edge between any two components.',
      'As a path through nodes ordered by distance from the source.',
      'As the set of all edges incident to the starting node.'
    ], 'A expands from an arbitrary starting node.', 'A light edge across the cut between nodes in the tree and nodes outside it is safe.']
  ],
  P11: [
    ['DFS and BFS', 'slide 6–16', 'How is the bag implemented for DFS and for BFS?', 'DFS with a stack, BFS with a queue.', ['DFS with a queue, BFS with a stack.', 'Both with a heap.', 'DFS with a heap, BFS with a stack.'],
      'Distinguish the last added from the first added node.', 'The stack extracts the last added first and goes in depth. The queue extracts the earliest added first and processes layers.'],
    ['BFS and paths', 'slide 15–16', 'Which path from the source does the BFS tree guarantee in a connected component?', 'The path with the fewest edges.', ['The path with the smallest weight for arbitrary weights.', 'The path with the largest possible number of edges.', 'A path that is shortest only to the first neighbor.'],
      'BFS expands by layers whose distance is counted in steps.', 'The first discovery of a node by BFS gives the minimum number of edges from the source.'],
    ['Edge relaxation', 'slide 31–35', 'When is an edge (u,v) tense?', 'When dist(u) + w(u,v) < dist(v).', ['When dist(u) + w(u,v) = dist(v).', 'When dist(u) + w(u,v) > dist(v).', 'When dist(v) + w(u,v) < dist(u).'],
      'The new path through u must strictly improve the path to v.', 'If the costs are equal, the existing value dist(v) stays. Only a shorter path triggers Relax(u,v).'],
    ['Dijkstra algorithm', 'slide 34–39', 'What is the key of node v in the Dijkstra heap?', 'The current value dist(v).', ['The value pred(v).', 'The smallest weight of an outgoing edge from v.', 'The alphabetical order of the nodes.'],
      'The not yet processed node with the best current distance is chosen.', 'The heap is ordered by distances from the source. Relaxing an edge can decrease a key.'],
    ['Bellman–Ford', 'slide 39, 43–49', 'Which of the covered algorithms can work with negative edges and detect negative cycles?', 'Bellman–Ford.', ['Dijkstra with a single processing of each node.', 'Kruskal.', 'BFS by the number of edges.'],
      'Look for a shortest-path algorithm that allows estimates to be improved again.', 'Bellman–Ford reconsiders the edges. Continued improvement after the prescribed number of passes indicates a reachable negative cycle.'],
    ['Floyd–Warshall', 'slide 64–67', 'What does Floyd–Warshall compare when one more intermediate node r is allowed?', 'The path so far u→v and the path u→r→v using the previously allowed intermediate nodes.', [
      'The direct edge u→v and the sum of weights of all edges from r.',
      'The longest paths from u and v to r.',
      'Only the predecessors of u and v, without their distances.'
    ], 'The best path either uses the newly allowed node or bypasses it.', 'For dist(u,v,r) the minimum is taken between dist(u,v,r−1) and dist(u,r,r−1) + dist(r,v,r−1).']
  ],
  P12: [
    ['Classes P, NP and co-NP', 'slide 10–12', 'What defines membership of a yes/no problem in NP?', 'For the answer "yes" there is a proof verifiable in polynomial time.', [
      'For the answer "no" there is a proof verifiable in polynomial time.',
      'The solution for every input can be found only exponentially.',
      'A proof for "yes" must be findable in constant time.'
    ], 'NP is about verifying an offered witness for a positive answer.', 'NP requires polynomial verification of a positive witness. By itself it does not give a fast way to find it.'],
    ['Classes P, NP and co-NP', 'slide 12, 18', 'Which inclusion holds for P with respect to the two verification classes?', 'P ⊆ NP and P ⊆ co-NP.', ['NP ⊆ P and co-NP ⊆ P.', 'P ⊆ NP, but P and co-NP are disjoint.', 'P ⊆ co-NP, but P and NP are disjoint.'],
      'If you can solve a problem quickly, you can verify the answer by solving again.', 'A polynomial decision algorithm computes both a positive and a negative answer. Therefore every problem in P is in both classes.'],
    ['NP-hardness and NP-completeness', 'slide 20–24', 'Which combination is sufficient for a problem Π to be NP-complete?', 'Π is NP-hard and belongs to NP.', ['Π is only NP-hard.', 'Π belongs only to NP.', 'Π is an arbitrary problem with an exponential algorithm.'],
      'NP-completeness requires hardness and the possibility of polynomial verification of a positive witness.', 'NP-hardness establishes a lower comparison with problems in NP. It must be shown separately that Π is also a member of NP.'],
    ['Direction of reduction', 'slide 26–28', 'To show the NP-hardness of Π from a known NP-hard problem A, which direction of reduction do you need?', 'A → Π, with a polynomial transformation.', ['Π → A, with a polynomial transformation.', 'Π → Π with an unchanged input.', 'A → Π with an arbitrarily exponential transformation.'],
      'Assume a fast algorithm for Π and use it to solve A.', 'You must quickly convert an instance of A into an instance of Π while preserving the answer. Solving Π then gives you the answer for A.'],
    ['Circuit satisfiability', 'slide 6–11, 28–32', 'What is the witness for the answer "yes" to the circuit satisfiability problem?', 'An input assignment that yields output 1 when the circuit is evaluated.', ['An assignment that yields 0 at the output.', 'A list of gate types without input values.', 'The fact that the circuit has at least one OR gate.'],
      'Satisfiability means there is at least one assignment with a positive output.', 'The verifier evaluates the gates for the offered inputs. Output 1 confirms that the circuit is satisfiable.'],
    ['Reduction to SAT', 'slide 28–32', 'Why is the output variable y added to the conjunction when reducing a circuit to SAT?', 'This requires the circuit output to be 1.', ['This removes all intermediate variables.', 'This sets the circuit output to 0.', 'This makes the formula hold for every input assignment.'],
      'The gate conditions alone say how to evaluate the circuit for given inputs.', 'The conjunction with y requires both that the gates are correctly connected and that the output is true. This preserves the satisfiability of the original instance.']
  ]
};

export const theoryCards = Object.entries(byLecture).flatMap(([lecture, cards]) =>
  [...cards, ...extraTheory[lecture], ...theoryScenarios[lecture]].map(([title, reference, prompt, answer, alternatives, hint, explanation], i) => ({
    id: lecture + '-' + (i + 1), lecture, title, reference, prompt, answer, alternatives, hint, explanation
  }))
);

const byId = new Map(theoryCards.map(card => [card.id, card]));

export function makeTheoryProblem({ id, seed }) {
  const card = byId.get(id);
  return {
    id: card.id,
    title: card.title,
    lecture: card.lecture,
    reference: card.reference,
    prompt: card.prompt,
    fields: [single('Choose one answer', card.answer, card.alternatives, seeded(seed))],
    hints: [card.hint],
    steps: [card.explanation],
    maxPoints: 1
  };
}
