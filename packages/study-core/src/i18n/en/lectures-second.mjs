import { table } from './problem-format.mjs';
import { topic, worked, fast } from './lecture-format.mjs';
import { equation, fraction, notation, power, subscript, sum } from './math-html.mjs';

export const secondLectures = {
  P07: {
    englishTitle: 'Randomized Data Structures',
    intro: 'How do you reach a record when you know its key? Chained hashing first determines the bucket, and a skip list uses ordered keys to jump over several positions at once.',
    topics: [
      topic('Dictionary and chained hashing', 'Dictionary and hash table with separate chaining', '4–24',
        'For h(k) = k mod m, two keys go into the same bucket if their difference is a multiple of m. To search, draw only that chain.', `
        <p>A <strong>dictionary</strong> associates each key with one record. For example, if the student ID number is the key, the record may contain the student's name. Insert(k,r) adds a pair, Lookup(k) returns the record or NULL, and Delete(k) removes the pair by key.</p>
        <p>Direct addressing reserves one slot for every possible key. A <strong>hash table</strong> uses the function h to place keys into only m <i lang="en">buckets</i>. When different keys have the same h(k), a <strong>collision</strong> occurs. Chained hashing stores them in a linked list in the same bucket.</p>
        ${equation('h(k) = k mod m, α =', fraction('n', 'm'))}
        <p>In this example h(k) is the remainder of division by m. The load factor α gives the average number of records per bucket, where n is the number of stored records.</p>
        <ul>
          <li><strong>CH-Insert</strong> adds the record at the beginning of its chain.</li>
          <li><strong>CH-Search</strong> walks only the chain of the computed bucket. With uniform and independent hashing and a constant α, search takes expected O(1). If all records land in the same bucket, search takes Θ(n) in the worst case.</li>
          <li><strong>CH-Delete</strong> removes an already located record in O(1) with a doubly linked chain. When you only have the key, first account for the cost of the search as well.</li>
        </ul>
        ${worked('Chained hashing', [
          'The remainders are 3, 3, 3 and 5 in turn. With CH-Insert the new element goes to the front of the list.',
          'So bucket 3 holds the order 24 → 17 → 10, and bucket 5 contains only 5.',
          'CH-Search(17) compares with 24 and then with 17. After deleting key 17, bucket 3 keeps 24 → 10.'
        ], { lab: "hash" })}
        ${fast('Arrange the keys by remainder. Two keys end up together exactly when their difference is a multiple of m. For a search or deletion task, draw only the bucket that changes, unless the whole table is requested.')}`),
      topic('Skip list · search, insertion and deletion', 'Skip lists · search, insertion and deletion', '26–34',
        'If a step to the right would skip over the sought key, drop down at the current node. On the bottom level, continue from the same value.', `
        <p>A <strong>skip list</strong> is a sequence of sorted linked lists. The bottom list L₁ contains all keys. Higher levels contain copies of selected keys, so one move on a higher level skips part of the bottom list. The Down pointer leads to the copy of the same key one level lower.</p>
        <ol>
          <li><strong>Search.</strong> Start at the head of the topmost list. If the next key is ≤ x, go right. When you would overshoot x, drop down from the current node. If you can no longer move right on L₁, the key is not present.</li>
          <li><strong>Insertion.</strong> Find the position of the new key in L₁ and insert it there. Each consecutive outcome rand() ≤ p adds one copy to the next level. The first outcome greater than p stops the insertion.</li>
          <li><strong>Deletion.</strong> Find the key, remove it from every level where it appears, and on each of those levels link its neighbours together.</li>
        </ol>
        ${worked('Search, insertion and deletion in a skip list', [
          'To search for 7, go right to 2 on L₃, down to L₂, right to 5, down to L₁ and right to 7.',
          'Insert 6 after 5 on L₁. Two successful promotions add copies after 5 on L₂ and after 2 on L₃.',
          'Delete 5 from L₂ and L₁. On both levels its predecessor is now linked to key 6.'
        ], { lab: "skipList" })}
        ${fast('For a search, mark the node from which you drop down. For an insertion, note the predecessor on each level where a copy will be created. Two successful promotions followed by a failure place the key in L₁, L₂ and L₃.')}`),
      topic('Height and expected time of a skip list', 'Skip-list height and expected search time', '35–42',
        'For a tall tower, compute the probability for one key and multiply by n. This gives an upper bound for at least one such tower.', `
        <p>For t promotions of one key you need t consecutive successes. For the tallest tower among n keys, sum the probability upper bounds over all keys.</p>
        ${equation(power(['(', fraction(1, 2), ')'], 't'), '=', power(2, '−t'))}
        <p>For t at least 2 log₂ n the upper bound for one key is ${notation(fraction(1, power('n', 2)))}. For any key whatsoever the bound is ${notation(fraction(1, 'n'))}. The expected search time is O(log n) because you expect a constant number of steps per level and a logarithmic number of levels.</p>
        ${worked('Bound for a tower that is too tall', [
          'One key needs eight consecutive promotions.' + equation(power(['(', fraction(1, 2), ')'], 8), '=', fraction(1, 256)),
          'Sum the bound over all 16 keys.' + equation('P ≤ 16·', fraction(1, 256), '=', fraction(1, 16))
        ], { task: 'For 16 keys, bound the probability that at least one reaches eight promotions, with p = ½.' })}`)
    ]
  },
  P08: {
    englishTitle: 'Trees I',
    intro: 'Start from the root and the order of the children. For a red-black tree also check the order (OI), the black height (BHI) and the color rule (CI).',
    topics: [
      topic('Ordered tree and the three traversals', 'Ordered trees and tree traversals', '4–11',
        'For each node mark three moments. PREORDER reads it on entry, INORDER after the first child, and POSTORDER on exit.', `
        <p>The children of a node form an ordered sequence T₁, …, Tₖ. The degree is the number of children, the level is the distance from the root, and the height is the longest path to a leaf. In the lecture the root has level 0 and a leaf has height 0. In a binary search tree the left keys are smaller and the right keys larger, so INORDER yields the sorted keys.</p>
        ${worked('Traversals of an ordered tree', [
          'PREORDER visits the root and then the children from left to right: A, B, E, C, D.',
          'INORDER first goes into T₁, then the root, then through T₂ and onwards. In B, E comes first, then B. The order is E, B, A, C, D.',
          'POSTORDER first traverses all children, then the root: E, B, C, D, A. The height is 2 because A → B → E has two edges.'
        ], { lab: "traversal" })}
        ${fast('For each node write a triple: entry, after the first subtree, exit. PREORDER takes the first moment, INORDER the second, POSTORDER the third. When tracing by hand, say that moment aloud while following the tree with your finger.')}`),
      topic('Red-black tree · invariants and height', 'Red–black tree invariants and height', '13–20, 47–48',
        'On the way to a NULL leaf every red node must be followed by a black one. This is where the factor 2 in the upper height bound comes from.', `
        <p>The root and the NULL leaves are black. OI maintains the BST order. BHI means an equal number of black nodes on all paths to the NULL leaves below a node. CI forbids two linked red nodes. The operations FINDKEY, INSERT and DELETE have logarithmic worst-case time. An AVL tree maintains a stricter balance.</p>
        <p>Induction on the height gives a lower bound on the number of internal nodes. Consecutive red nodes are forbidden, so on a path to a NULL leaf at least half of the nodes must be black.</p>
        ${equation('n + 1 ≥', power(2, 'bh(x)'), '≥', power(2, fraction('h', 2)), ' ⇒ h ≤ 2', subscript('log', 2), '(n+1)')}
        ${worked('Height bound for 31 nodes', [
          'Substitute n = 31 into the height inequality. In the logarithm n + 1 = 32.',
          'Since 32 = 2⁵, the bound gives h ≤ 2 · 5 = <strong>10</strong>.'
        ], { task: 'Determine the upper bound on the height of a red-black tree with 31 internal nodes.' })}
        ${fast('To check BHI, count the black nodes on one path to a NULL leaf. On every other branch check whether you get the same number. For a node below the root, compare only the paths from that node to its NULL leaves.')}`),
      topic('NULL leaves in a red-black tree', 'NIL leaves in red–black trees', '14–16',
        'For bh(x), start counting after x and include the last black NULL. Every empty spot for a child is a separate NULL leaf.', `
        <p>At every place where a left or right child is missing there is a <strong>black NULL leaf</strong> (NULL leaves). If a node with a key lacks both children, it has two NULL leaves. If it lacks one child, it has one. On the slides these leaves are implicit.</p>
        <p>The black height counts the black nodes after the starting node x. The black NULL leaf is included in the count. For NULL itself, bh(NULL) = 0.</p>
        ${worked('Black height with NULL leaves', [
          'Leave the starting node 10 out of the count. Include the final NULL leaf because it is black.',
          'To the left of 10 you have two paths through the red node 5. On each of them only the final NULL is black, so both paths give 1.',
          'To the right of 10 you go straight to a black NULL, so this path gives 1 as well. All three paths give the same number, hence <strong>bh(10) = 1</strong>. The tree has 2 keys and 3 NULL leaves.'
        ], { task: "The black root 10 has only a red left child 5. Draw the NULL leaves and determine bh(10)." })}
        ${fast('When the drawing has no uncle S during insertion, read its color as black. During deletion, the replacement s may be exactly a NULL leaf.')}`, 'inspect'),
      topic('Insertion · parent O, uncle S and grandparent D', 'Red–black tree insertion and fix-up', '21–33',
        'With a red parent, look at the uncle first. Red means recoloring. With a black uncle, the middle key of D, O and x ends up on top after the rotations.', `
        <p>Insert by BST order and color the new x red. If the parent is black, you are done. For an equal key the pseudocode overwrites the record. If red–red appears, choose the scenario according to the uncle and the geometry.</p>
        ${table(['Scenario from the slides', 'Fix'], [
          ['1 · x is the root', 'Color x black.'],
          ['2 · O and S red', 'Color O and S black, D red. Continue from D.'],
          ['3 · O red, S black, zigzag', 'Color x black and D red. Two rotations, first x with O, then x with D.'],
          ['4 · O red, S black, straight line', 'Color O black and D red. One rotation of O with D.']
        ], 'Insertion, with left–right mirroring')}
        ${worked('Insert 20 when 30 is the black root and 10 its red left child', [
          '20 goes to the right of 10. The uncle is a black NULL, so the shape is left–right, scenario 3.',
          'Rotate left around 10, then right around 30. Node 20 goes to the middle and up.',
          '20 is a black root with red 10 and 30. The BST order and both color invariants hold again.'
        ])}
        ${fast('Check the uncle first. If it is red, recolor right away and move up. If it is black, draw only the three keys and their boundary subtrees. In the part being rotated, the middle one of the three keys ends up on top.')}`, 'insert'),
      topic('Deletion · extra blackness and four scenarios', 'Red–black tree deletion and fix-up', '34–46',
        'For the extra blackness, look at the color of the node you actually remove. During the fix-up, mark the far nephew on the outer side of the replacement s.', `
        <p>First delete as in a BST. If the node has two children, copy the successor and physically remove that one instead. Look at the original color of the physically removed node. If it is black, the replacement s takes over the extra blackness. A red replacement can absorb it by turning black. The blackness can also be pushed up to the root.</p>
        ${table(['Scenario when s is on the left', 'What you do'], [
          ['1 · red sibling B', 'Rotate left around the parent O, swap the colors of B and O, then determine the case again.'],
          ['2 · black B, both nephews black', 'Color B red. Pass the blackness to the parent. If O is red, color it black and stop.'],
          ['3 · black B and far nephew red', 'Rotate left around O, swap the colors of B and O and color the far nephew black.'],
          ['4 · black B, far black and near red', 'Rotate right around B, color the near nephew black and B red, then apply 3.']
        ], 'Deletion scenario numbers from the slides')}
        ${worked('Deletion from a red-black tree', [
          'In the tree, 10, 5 and 20 are black. 5 is to the left of 10, 20 to the right, and 25 is the red right child of 20.',
          'After removing 5, s is the left NULL below 10. The sibling 20 is black, the far nephew 25 is red: scenario 3.',
          'A left rotation around 10 puts 20 at the root. Color 25 black. You get 20 with black children 10 and 25.'
        ], { task: "Delete 5. The black 10 has black children 5 and 20, and 20 has a red right child 25." })}
        ${fast('The near nephew is on the side of the replacement s, the far one is toward the outside. Mark it before the rotation. When s is a right child, mirror left and right in the table. For points, also write the reason for choosing the scenario, not just the final drawing.')}`, 'delete')
    ]
  },
  P09: {
    englishTitle: 'Trees II',
    intro: 'A self-adjusting tree uses rotations to bring the accessed key to the root. A B-tree keeps several keys per node so that it has few levels and few disk accesses.',
    topics: [
      topic('Self-adjustment · SPLAY(K,T)', 'Splay trees and splaying', '6–26, 33–38',
        'Same-side links lift the parent with the first rotation. Different links lift x first. This quickly separates zig-zig from zig-zag.', `
        <p>A successful SPLAY puts K at the root, and after a failure the root is its inorder predecessor or successor. The key order remains the BST order. For x and its ancestors distinguish three cases by the numbers from the slides:</p>
        ${table(['Scenario', 'Rotations'], [
          ['1 · x is a child of the root', 'One rotation of x with its parent (zig).'],
          ['2 · same direction twice', 'First rotate the parent with the grandparent, then x with the parent (zig-zig).'],
          ['3 · two different directions', 'First rotate x with the parent, then x with the grandparent (zig-zag).']
        ], 'Rotations from bottom to top')}
        ${worked('SPLAY(10) in the left chain 30 → 20 → 10', [
          '10 and 20 are left children, so this is scenario 2. Rotate right around 30. Now 20 is the root: 10 on the left, 30 on the right.',
          'Rotate right around 20. 10 becomes the root, and below its right branch are 20 and then 30.',
          'In INORDER you read 10, 20, 30, as before. The root is the sought key.'
        ])}
        <p>FINDKEY performs SPLAY and checks the root. A single call can take Θ(n), but the amortized bound is O(log n). The slides also describe a top-down version that restructures the tree during the descent.</p>
        ${fast('Identify the triple x–parent–grandparent and the directions before drawing. For the same side, the parent goes up in the first rotation; for different sides, x does. Determine the case again after each triple.')}`),
      topic('Insertion and deletion in a splay tree', 'Splay tree insertion and deletion', '27–32',
        'When joining, bring the largest key of the left tree to the top. Its empty right branch gives the exact spot for the right tree.', `
        <p>INSERT inserts by BST order and then performs SPLAY of the new key. DELETE first performs SPLAY(K,T). If K is the root, remove it and join the two subtrees with the procedure CONCAT. If the left subtree exists, SPLAY(+∞,T<sub>L</sub>) brings its largest key to the root. Then attach T<sub>D</sub> to it as the right branch. If there is no left subtree, the right one suffices.</p>
        ${worked('Join the left subtree {2,5,8} and the right {12,15}', [
          'After deleting 10, all keys in the left subtree are smaller than those on the right side.',
          'SPLAY(+∞,T<sub>L</sub>) brings the largest left key 8 to the root. Its right subtree must be empty.',
          'Place the old right subtree as the right branch of 8. The root is 8, and the inorder is 2,5,8,12,15.'
        ])}`),
      topic('B-tree of order m and insertion', 'B-trees of order m and insertion', '40–54, 62–65',
        'For order 5, count a capacity of 4 keys per node. When a fifth arrives, sort them and send the middle key to the parent.', `
        <p>In the convention from the slides m is odd. All leaves are at the same depth. A node has at most m−1 keys, and every non-root node at least ⌊m/2⌋. An internal node with k keys has k+1 children. The root may be a leaf, otherwise it has from 2 to m children.</p>
        ${worked('Insertion into a B-tree', [
          'The first four keys give the root [1,2,8,12]. The capacity is 4.',
          'When 25 arrives, temporarily hold the sorted [1,2,8,12,25]. The middle is 8.',
          'Promote 8 into a new root. Its children are [1,2] and [12,25]. Repeat the same procedure upward if the parent overflows.'
        ], { lab: "bTree" })}
        <p>For the full capacity, multiply the number of nodes per level by at most m−1 keys. The root is at level 0.</p>
        ${equation('(m−1)·', sum('i=0', 'h'), power('m', 'i'), '= (m−1)·', fraction([power('m', 'h+1'), '−1'], 'm−1'), '=', power('m', 'h+1'), '−1')}
        <p>A height of order ${notation('O(', subscript('log', 'm'), 'n)')} gives a small number of disk page reads.</p>
        ${fast('For m = 5, immediately note the minimum 2 and maximum 4 for non-root nodes. For insertions without overflow, it suffices to add the key to the affected leaf. Redraw the whole tree only at a split or for a requested final state.')}`),
      topic('Deletion in a B-tree · borrowing or merging', 'B-tree deletion · borrowing and merging', '55–61',
        `First check whether a neighbor has a surplus. When borrowing, the parent separator moves down into the emptier node, and the neighbor's key takes its place.`, `
        <p>Replace an internal key by its inorder predecessor or successor and remove the copied key from the leaf. If the leaf is below the minimum, look at the immediate siblings. If they can lend, pass the appropriate key through the parent. If they are at the minimum, merge the leaf with the sibling and the parent separator. Check the parent, and if the root is left without keys and has one child, that child becomes the root.</p>
        ${worked('Order 5 · root [8], children [1,2] and [12,16,25]', [
          'Delete 1. The left leaf with [2] is below the minimum of 2.',
          'The right sibling has 3 keys. Send its smallest, 12, to the parent, and the old separator 8 to the left leaf.',
          'The new root is [12]. The children are [2,8] and [16,25]. Both leaves now have an allowed number of keys.'
        ])}
        ${fast('When one key is missing, first check whether a sibling can give a key without dropping below the minimum. When borrowing into a leaf, you move the parent separator down. When merging, that separator disappears from the parent, so the check continues upward.')}`)
    ]
  },
  P10: {
    englishTitle: 'Graphs I',
    intro: `Here you build two things: a structure that knows which component each node belongs to, and a minimum spanning tree of an entire undirected graph. Both meet in Kruskal's algorithm.`,
    topics: [
      topic('Disjoint sets · tree and shallow threaded tree', 'Disjoint sets (union–find) and tree representations', '4–48',
        'For union by size, track the number of changes. In an ordinary tree, redirect the root of the smaller set; in a shallow threaded tree, every node of it.', `
        <p>Make-Set(x) creates a singleton set, Find-Set(x) returns the representative, and Union(x,y) merges sets. In the tree representation the root points to itself. For union by size, attach the smaller root under the larger one. The depth of an element grows only when its set at least doubles in size. At most log₂ n such steps suffice.</p>
        <p>In a shallow threaded tree each element points directly to the representative. Find-Set is O(1). Union must update all pointers in one of the sets. If the larger set is updated, a sequence of unions can cost Θ(n²). Weighted-Union updates the pointers of the smaller set, and the same doubling count gives a total of O(n log n) redirections for n elements.</p>
        ${worked('Union of sets of different sizes', [
          'The set {1, 2} is smaller. After the union the representative of the larger set remains 3.',
          'In the ordinary tree representation, redirect only root 1 to 3. Node 2 still reaches 3 through 1.',
          'In the shallow threaded representation, redirect 1 and 2 directly to 3. So two pointers change.'
        ], { task: 'Merge {1,2} with representative 1 and {3,4,5,6} with representative 3. Compare the changes in both representations.' })}
        ${fast('For a task with parent lines, separate the two implementations. In the ordinary tree you change only the root pointer of the smaller set. In the shallow threaded tree you change all representatives in the smaller set. For equal sizes follow the rule from the pseudocode.')}`),
      topic('Union by rank and path compression', 'Union by rank and path compression', '49–66',
        'Keep two rows, parent and rank. Compression redirects parents. Increase the rank only when uniting two different roots of the same rank.', `
        <p>PC-Find-Set follows parents to the representative, and on the way back sets the parent of every node on that path to the root. In PC-Union the smaller rank goes under the larger. Only for equal ranks does the rank of the winning root grow by 1. After compression the rank is not recomputed.</p>
        ${worked('Path compression', [
          'PC-Find-Set(1) first determines that 4 is the representative.',
          'On the way back it sets parent(2)=4 and parent(1)=4. The other pointers, outside the visited path, stay as they are.',
          'The next Find-Set(1) reaches 4 with one pointer. Keep the ranks as they were.'
        ], { task: "Call PC-Find-Set(1) for the parent path 1 → 2 → 4, where parent(4) = 4." })}
        <p>For a representative r it holds that |set| ≥ 2<sup>rank(r)</sup>. Each rank strictly increases along the path toward the root. In the lecture the total bound is O(m log* n) for m operations, n of which create sets. The computation of log* 16 goes 16 → 4 → 2 → 1, so three applications of log₂.</p>
        ${fast('On paper keep two rows, parent and rank. In Find-Set first find the root, then fix all values on the path. For equal ranks, in the pseudocode PC-Union(x,y) the root of y gets rank +1.')}`),
      topic('Graph, cut and safe edge', 'Graphs, cuts and safe edges', '68–85, 112–116',
        'Mark both sides of the cut. The lightest crossing edge is safe if all already chosen edges stay within one side or the other.', `
        <p>A graph is G = (V,E). The adjacency matrix gives a Θ(1) edge check with Θ(|V|²) space. The adjacency list takes O(|V|+|E|) and lets you read only the actual neighbors. In a connected undirected weighted graph, a spanning tree connects all nodes with |V|−1 edges and no cycles.</p>
        <p>A cut (S,V−S) <em>respects</em> A if no already chosen edge from A crosses the cut. The lightest edge across such a cut is safe for A. Adding that edge to an MST that does not yet contain it creates a cycle. From it you can remove another edge across the same cut, with the weight staying equal or dropping.</p>
        ${worked('Lightest edge across a cut', [
          'For S = {A,B} both ends of edge AB are in S. The cut therefore respects {AB}.',
          'The cut is crossed by AC of weight 5 and BC of weight 3. Choose <strong>BC</strong>, the lightest edge across the cut.',
          'The cut respects the existing set, so you can add BC and still extend the result to a minimum spanning tree.'
        ], { task: 'For AB = 1, AC = 5 and BC = 3, AB has already been chosen. Which edge is safe across the cut S = {A,B}?' })}`),
      topic('Kruskal and Prim on the same graph', 'Minimum spanning trees · Kruskal and Prim', '86–111, 117',
        'Kruskal examines edges by weight and joins components. For the next step Prim looks at the boundary of the one tree it is already building.', `
        <p>Kruskal reads all edges by increasing weight. It accepts an edge only if its ends have different representatives. Prim keeps one growing tree and accepts the lightest edge that leads from the tree to an outside node.</p>
        ${worked('Kruskal and Prim', [
          'Kruskal takes AB and BC. It skips AC because A and C are already connected. Then it takes CD, so the MST has 3 edges of weight <strong>7</strong>.',
          'Prim from D first takes DC=4. From {D,C} it picks CB=2, and from {D,C,B} it picks BA=1. This reaches the same tree of weight 7.',
          'Check that all 4 nodes are present. Prim picks weights 4,2,1 because in each step it looks only at the current boundary of the tree.'
        ], { lab: "spanning" })}
        ${fast('If the method is not specified, for a small graph with a list of weights it is fastest to sort once and write take or skip next to each edge. When Prim is requested, keep key(v) as the weight of the single cheapest connection to the current tree. The key is not the sum from the starting node.')}
        <p>For a connected simple graph, Kruskal with sorting takes O(|E| log |V|). Prim with a binomial heap has the same bound, and with a Fibonacci heap and an adjacency list O(|E|+|V| log |V|). Then Insert and DecreaseKey are amortized O(1), and ExtractMin is amortized O(log |V|).</p>`)
    ]
  },
  P11: {
    englishTitle: 'Graphs II',
    intro: 'First establish what is asked. A traversal uses a queue or a stack. For shortest paths, decide whether distances from a single source or for all pairs are required, and check whether there are negative weights.',
    topics: [
      topic('General graph traversal, DFS and BFS', 'Graph traversal · depth-first and breadth-first search', '6–23',
        'In BFS remember the first parent of each node. Follow these parents from the target to the source and reverse the list for the shortest path by number of edges.', `
        <p>The general Traverse stores (p,v) in a bag. When it first removes a still unmarked v, it marks it, sets parent(v)=p and adds the outgoing edges. A stack gives DFS, and a queue gives BFS. If the graph is not connected, start again from every still unmarked node and you get a traversal forest. In a directed graph follow the outgoing edges.</p>
        ${worked('BFS and DFS traversals', [
          'BFS stores B and then C in the queue. After B, D is added to the queue, so the visiting order is A, B, C, D.',
          'Recursive DFS with the same neighbor order goes A, B, D and only then returns for C.',
          'BFS gives the shortest path to D by number of edges, A → B → D, of length 2.'
        ], { task: "A has neighbors B and C, B has neighbor D. Write down the BFS and DFS order from A, with neighbors in the given order." })}
        ${fast('For BFS keep a queue by levels and write down the first parent. For an iterative DFS that must produce the order of a recursive DFS, push the neighbors onto the stack in reverse order. If the task gives concrete pseudocode, follow its order of Push operations.')}
        <p>With an adjacency list the time is O(|V|+|E|). BFS gives the shortest path by number of edges. DFS gives a traversal tree, so the path chosen along the way may be longer.</p>`),
      topic('SSSP, edge relaxation and the shortest-path tree', 'Single-source shortest paths and edge relaxation', '25–44',
        'Compute dist(u)+w(u,v). If it is smaller than dist(v), immediately change both the distance and pred(v). Later pred reconstructs the path for you.', `
        <p>InitSSSP sets dist(s)=0, the other distances to ∞ and all pred to NULL. Relax a tense edge so that dist(v) becomes the new sum and pred(v)=u. You read the path backwards along pred to the source s.</p>
        ${equation('dist(u) + w(u,v) < dist(v) ⇒ dist(v) ← dist(u) + w(u,v)')}
        <p>The shortest-path tree SPT takes the shortest paths from the given source. The minimum spanning tree MST minimizes the sum of the weights of all its edges.</p>
        ${worked('Shortest paths and minimum spanning tree', [
          'The MST takes the two lightest edges that connect all three nodes. These are AB and BC, with total weight 2 + 2 = 4.',
          'For the SPT from A, the path to B costs 2. C is reached directly at cost 3, and via B at 2 + 2 = 4.',
          'The SPT therefore takes AB and AC. The choice depends on the goal you are optimizing.'
        ], { task: 'In the graph with AB = 2, BC = 2 and AC = 3, determine the MST and the SPT with source A.' })}
        <p>A negative cycle ruins a finite shortest path to t if it is reachable from s and t can be reached from that cycle. Each traversal of the cycle lowers the cost further. In SSSP from s, a negative cycle that is not reachable does not change the result.</p>`),
      topic(`Dijkstra's algorithm`, 'Dijkstra’s algorithm', '45–60',
        'With nonnegative weights, the target is final once you extract it as the minimum. Then you may stop if only the path to it is requested.', `
        <p>For nonnegative weights, extract the not yet processed node with the smallest dist and relax its outgoing edges. Its distance is final because any path through a not yet processed node would have to start with an equal or larger distance and add a nonnegative weight. With the Fibonacci heap from the slides the time is O(|E|+|V| log |V|).</p>
        ${worked(`Dijkstra's algorithm`, [
          'Start from A. After relaxing, write dist(B)=5 with pred(B)=A and dist(C)=2 with pred(C)=A.',
          'C has the smallest dist. Via C the candidate for B is 2+1=3, so correct dist(B) to 3 and pred(B) to C.',
          'Extract B with 3. The shortest path to B is A → C → B, of cost <strong>3</strong>.'
        ], { lab: "dijkstra" })}
        ${fast('On a small graph use a table of dist and pred. With each extracted node change only the affected rows. If only the path to t is requested, you may stop when you extract t as the smallest dist. Finding t for the first time is not enough.')}`),
      topic('Bellman–Ford and negative edges', 'Bellman–Ford and negative-weight edges', '61–80',
        'To finish early, wait for a whole pass without improvement. An improvement on an extra pass after |V|−1 passes reveals a reachable negative cycle.', `
        <p>The slides give a version with the queue divided into phases and a version with passes over the edges. For a manual trace you can go through all edges in the given order. In the standard version at most |V|−1 passes suffice, followed by an extra check of tense edges with a reachable start. The pseudocode from the slide uses |V| passes and then the check. If a table by phases of the exact pseudocode is requested, follow the stated count, order and updating.</p>
        ${worked('Bellman–Ford', [
          'First pass: B still has ∞, so the first edge is not relaxed. The other two edges set d(B)=4 and d(C)=5.',
          'Second pass: via B the candidate for C is 4−2=2, so write d(C)=2 and pred(C)=B. Nothing else changes.',
          'In the extra check there is no tense edge. You reach C via A → B → C at cost <strong>2</strong>.'
        ], { task: "Determine the shortest path from A to C. Relax the edges in the order B→C(−2), A→B(4), A→C(5)." })}
        ${fast('If a whole pass changes no dist, you are already done. Do not stop after a single edge without change. If even after |V|−1 passes you can still improve dist via a reachable edge, there is a negative cycle reachable from the source.')}`),
      topic('APSP and Floyd–Warshall', 'All-pairs shortest paths and Floyd–Warshall', '81–102',
        'For phase r compare the old distance from u to v with the path through r. Skip candidates with infinite distance to or from r.', `
        <p>APSP asks for the distances for all ordered pairs. Repeating SSSP from every source is one method. In a DP with the number of allowed edges k you have |V|³ states and up to |V| candidates per state. Floyd–Warshall uses a more useful third index r: the interior nodes of the path may only be 1, …, r.</p>
        ${equation('dist(u,v,r) = min{ dist(u,v,r−1), dist(u,r,r−1) + dist(r,v,r−1) }')}
        <p>For r=0 write 0 on the diagonal, the weight of the direct edge where it exists, and ∞ otherwise. In each phase use r as the intermediate node. The outer loop is over r. The time is Θ(|V|³), and storing all layers needs Θ(|V|³) space. If there is no negative cycle and only finite distances are needed, working in the same matrix suffices, with Θ(|V|²) space.</p>
        ${worked('Floyd–Warshall', [
          'Initially d(A,C)=8 and d(A,B)+d(B,C)=3+2=5.',
          'When B comes as the intermediate, write min(8,5)=5 into d(A,C).',
          'There is no other improvement. A → B → C has a finite length of <strong>5</strong>.'
        ], { lab: "floyd" })}
        ${fast('On paper, in phase r look only at rows u for which d(u,r) is finite and columns v for which d(r,v) is finite. Write the changes into the matrix if separate layers are not requested. A negative value on the finite diagonal shows that the graph contains a negative cycle.')}`)
    ]
  },
  P12: {
    englishTitle: 'Introduction to Computational Complexity',
    intro: 'For a proof with the classes P and NP, use a yes/no question. For membership in NP, write the certificate and the verification. For NP-hardness, show how a solution of the new problem would solve an already known NP-hard problem.',
    topics: [
      topic('P, NP, co-NP and circuit satisfiability', 'P, NP, co-NP and circuit satisfiability', '4–36',
        'For membership in NP, write what the certificate for a YES answer looks like and explain how you verify it in polynomial time.', `
        <p>P contains yes/no problems solvable in polynomial time in the length of the input encoding. In NP, a YES answer has a certificate of polynomial length and a verification in polynomial time. In co-NP such a certificate exists for a NO answer. P is contained in both. Whether P = NP remains an open question.</p>
        ${worked('P, NP and co-NP on the example of a circuit', [
          'If all input bits are given, traverse the circuit from the inputs to the output. You evaluate each gate once. The question is in P.',
          'For the question of whether there is an input for which the output is 1, the certificate is the concrete input values. Compute the output and accept if it is 1. This shows membership in NP.',
          'For the question of whether the output is 1 for every input, the certificate of the NO answer is a single counterexample, an input that gives 0. This gives membership in co-NP.'
        ], { task: "For a Boolean circuit without feedback, classify the questions about a single input, the existence of an input, and all inputs." })}
        ${fast('Underline the quantifier. “For a given input” requires a computation, “there exists an input” requires a single YES certificate, and “for every input” is refuted by a single NO certificate. For a clique of size k, list k vertices and check each pair of them. For a Hamiltonian path, list the order of the vertices and check uniqueness and the adjacent edges.')}`),
      topic('NP-hard, NP-complete and the direction of reduction', 'NP-hardness, NP-completeness and reduction direction', '37–47',
        'To prove hardness, start from a known hard problem toward the new one. Ask how you would solve the old one with a solver for the new one.', `
        <p>An NP-hard problem Π admits polynomial reductions from all problems in NP. For NP-completeness also show that Π belongs to the class NP. On the slides this condition is called NP-easiness.</p>
        ${equation('A', subscript('≤', 'p'), 'Π,   A(x) = DA ⇔ Π(f(x)) = DA')}
        <p>The transformation f converts every input x of the known problem A. It must be polynomial and preserve the answer in both directions.</p>
        ${worked('What to write in an NP-completeness proof', [
          'For Π give a certificate and describe the verification in polynomial time.',
          'Take an A that you already know is NP-hard. Convert its arbitrary input x into an input f(x) for Π.',
          'Prove both directions YES ⇔ YES and estimate the cost of the conversion. Then an imagined polynomial algorithm for Π solves A through f as well. Conclude NP-hardness and NP-completeness.'
        ])}
        ${fast('Above the proof, immediately write “known hard A → new Π”. Check the question: if someone gave me a solver for Π, could I solve A with it? If not, change the construction or check the direction.')}`),
      topic('Reduction from circuit satisfiability to SAT', 'Reduction from Circuit SAT to SAT', '48–62',
        'Assign one variable to the output of each gate and reuse it on all branches. Add the condition that the output of the whole circuit is 1.', `
        <p>Introduce one intermediate variable for the output of each gate. State each gate as an equivalence condition between that variable and the operation on the gate's inputs. Join all conditions by conjunction, and at the end add the requirement that the circuit output is 1. Going in order from inputs to output, each condition uniquely determines the output of the individual gate.</p>
        ${worked('Reduction of a circuit to SAT', [
          'Write F = (y ⇔ (x₁ ∧ x₂)) ∧ (z ⇔ ¬y) ∧ z.',
          'If the circuit gives 1 on some input, set y and z to the actual gate outputs. All parts of F are true.',
          'If F has a satisfying assignment, the first two equivalences force the correct gate values, and z forces output 1. The same x₁ and x₂ satisfy the circuit.',
          'The construction yields one constant-size condition per gate of fixed arity and runs in polynomial time. Therefore SAT is NP-hard. A given assignment for SAT can be verified by evaluating the formula, so SAT is in NP and hence NP-complete.'
        ], { lab: "circuit" })}
        ${fast('When the circuit uses the output of the same gate several times, use the same intermediate variable. This avoids copying the subformula multiple times. For this SAT task a general Boolean formula suffices. If the question explicitly asks for 3-SAT or CNF, you must deliver exactly that form.')}`)
    ]
  }
};

