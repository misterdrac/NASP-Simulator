import { table } from './problem-format.mjs';
import { topic, worked, fast } from './lecture-format.mjs';
import { equation, fraction, notation, power, root, subscript, sum } from './math-html.mjs';

export const firstLectures = {
  P01: {
    englishTitle: 'Asymptotic Analysis',
    intro: 'When you get an expression or pseudocode, first decide what you are counting. Then compare its growth with the function in the question. To check a claim, a single ratio is usually enough. For a proof with constants, write down the inequality.',
    topics: [
      topic('Code analysis and finding a duplicate', 'Code analysis and finding a duplicate', '4–24',
        'For nested loops, count the inner steps for each i and then add them up. If they are 1, 2, …, n in turn, use n(n+1)/2 right away.', `
        <p>In the RAM model, basic arithmetic, comparisons and element access cost constant time. Add up the costs of consecutive loops. In a nested loop, count the inner iterations for each outer iteration. If there are 1 to n of them in turn, you get an arithmetic sum.</p>
        ${equation(sum('i=1', 'n'), 'i =', fraction('n(n+1)', '2'))}
        <p>You expect the same sum in an array of the numbers 1 to n. If every number is present and one appears twice, the sum of the input is larger by exactly the repeated number.</p>
        ${worked('Redundant number', [
          'In the input [1, 2, 3, 3, 4] every number from 1 to 4 occurs, and only one appears twice.',
          'The sum of the input is 13. Without the duplicate I expect 4·5/2 = 10.',
          'The duplicate is 13 − 10 = <strong>3</strong>. A single pass gives Θ(n) time and Θ(1) extra space.'
        ], { lab: "duplicate" })}
        ${fast('When the task guarantees exactly one extra element and no number missing, subtract the expected sum. A frequency table makes sense when no such guarantee exists.')}`),
      topic('Asymptotic notations O, Ω, Θ, o and ω', 'Big O, big omega, theta, little o and little omega', '21–39',
        'For Θ, look for both bounds of the same ratio. It is enough that f(n)/g(n) stays between two positive constants for large n.', `
        <p>For sufficiently large n and non-negative functions, O is the upper bound, Ω is the lower bound, and Θ is both bounds for the same function. The big notations require suitable positive constants to exist. The small ones require a strict inequality for <strong>every</strong> c &gt; 0 with a threshold n₀ that may depend on c.</p>
        ${table(['Notation', 'What you show for n ≥ n₀'], [
          ['O(g)', '0 ≤ f(n) ≤ c·g(n)'], ['Ω(g)', '0 ≤ c·g(n) ≤ f(n)'],
          ['Θ(g)', '0 ≤ c₁·g(n) ≤ f(n) ≤ c₂·g(n)'],
          ['o(g)', '0 ≤ f(n) &lt; c·g(n) for every c &gt; 0'],
          ['ω(g)', '0 ≤ c·g(n) &lt; f(n) for every c &gt; 0']
        ], 'Definitions of the asymptotic notations')}
        ${worked('Constants for proving Θ', [
          'For n ≥ 1 we have n ≤ n² and 1 ≤ n².',
          'Hence 3n² ≤ 3n² + 5n + 7 ≤ (3 + 5 + 7)n² = 15n².',
          'Take c₁ = 3, c₂ = 15, n₀ = 1. This gives Θ(n²).'
        ], { lab: "polynomial" })}
        ${fast('When all terms are non-negative, for the upper bound of a polynomial add up the coefficients and take n₀ = 1. For the lower bound keep the leading term. With negative terms, first check the lower bound for sufficiently large n. The smallest possible constants are not required.')}`),
      topic('Comparing growth rates and logarithm rules', 'Comparing growth rates and logarithm rules', '31–50',
        'Convert the logarithms to the same base and cancel common factors before taking the limit. A change of base introduces only a constant factor.', `
        <p>Divide the function f by the argument of notation g, where g(n) is positive for sufficiently large n. First cancel common factors. If the ratio has no limit, use the definition with constants for the bound.</p>
        ${table(['Limit of the ratio ' + notation(fraction('f(n)', 'g(n)')), 'Notations for f relative to g'], [
          ['0', 'o and O'], ['Positive and finite', 'Θ, O and Ω'], ['+∞', 'ω and Ω']
        ], 'Conclusion for sufficiently large positive f and g')}
        ${equation(subscript('log', 'a'), '(', power('n', 'k'), ') = k ·', subscript('log', 'a'), 'n')}
        <p>Compare the exponents of n first, then the exponents of the logarithm. Every fixed positive power of n outgrows every fixed power of a logarithm. For exponential functions, a larger fixed base gives faster growth.</p>
        ${worked('Comparing growth with a ratio', [
          'Cancel the common factor n. The resulting ratio tends to zero, so o and O hold.'
            + equation(fraction(['n·', subscript('log', 2), 'n'], power('n', 2)), '=', fraction([subscript('log', 2), 'n'], 'n'), '→ 0'),
          'The ratio is a positive constant, so Θ, O and Ω hold.' + equation(fraction([5, power('n', 2)], power('n', 2)), '= 5'),
          'The third ratio is the reciprocal of the first. It tends to +∞, so ω and Ω hold.' + equation(fraction('n', [subscript('log', 2), 'n']), '→ +∞')
        ], { task: "Compare n·log₂ n with n², then 5n² with n² and n with log₂ n. Select all correct asymptotic notations." })}
        ${fast('Before differentiating, cancel common factors and convert logarithm bases. For example, 2<sup>log₄ n</sup> = 2<sup>(log₂ n)/2</sup> = √n. For multiple choice, first write 0, a finite positive number or ∞ for each row.')}`)
    ]
  },
  P02: {
    englishTitle: 'Recurrences I',
    intro: 'For recurrences, first check whether the exact value of the function or the order of growth of the running time is asked for. Write down the base case, the number of calls, the size of each subproblem and the cost outside the calls.',
    topics: [
      topic('Setting up a recurrence and induction', 'Recurrence relations and induction', '4–31',
        'Separate three pieces of information. The number of calls goes in front of T, the subproblem size inside the parentheses, and the work outside the calls is added at the end.', `
        <p>Binary search has one subproblem of size n/2 and constant work per call. When tiling a 2 × n board, the first column is closed by one vertical domino or two horizontal ones, so f(n) = f(n−1) + f(n−2), with f(1) = 1 and f(2) = 2.</p>
        ${worked('Proof by induction', [
          'For n = 2<sup>k</sup> the goal is f(n) = 2n − 1. The base case f(1) = 1 = 2·1 − 1 holds.',
          'Assume the claim for the smaller argument n/2, so f(n/2) = n − 1.',
          'Substitute f(n) = 2(n − 1) + 1 = 2n − 1. The exact function is obtained, and its order of growth is Θ(n).'
        ], { task: "For f(n) = 2f(n/2) + 1 and f(1) = 1 prove f(n) = 2n − 1, with n a power of 2." })}
        <p>In the proof, label the base case (BC), the hypothesis (IH) and the step (IS). If the recurrence calls two smaller indices, check all required base cases. For the candidate c·log n, the base case n = 1 deserves checking because log 1 = 0.</p>`),
      topic('Recursion tree and cost per level', 'Recursion trees and cost per level', '33–41, 45–49',
        'The cost of a level is the number of nodes times the cost per node. When the level costs are equal, that amount and the number of levels are enough.', `
        <p>In the recurrence ${notation('T(n) = aT(', fraction('n', 'b'), ') + f(n)')} the number a tells how many subproblems arise. Dividing by b gives the size of each subproblem. On level i, multiply the number of calls by their individual cost.</p>
        ${equation(subscript('C', 'i'), '=', power('a', 'i'), '· f(', fraction('n', power('b', 'i')), ')')}
        <p>For n a power of the base b, the depth down to T(1) is ${notation('L =', subscript('log', 'b'), 'n')}. Add the cost of the ${notation(power('a', 'L'))} leaves.</p>
        ${worked('Recursion tree', [
          'C<sub>i</sub> = 3<sup>i</sup>·(n/4<sup>i</sup>)² = n²·(3/16)<sup>i</sup>.',
          'The internal levels form a decreasing geometric series with total cost at most n²/(1 − 3/16). The number of leaves is n<sup>log₄ 3</sup>, of a lower order than n².',
          'The root alone costs n². The upper and lower bounds give <strong>Θ(n²)</strong>.'
        ], { lab: "recursionTree" })}
        <p>For T(n/3) + T(2n/3) + n, the fully active levels cost n each. The shortest path to the base has about log₃ n levels, the longest about log<sub>3/2</sub> n. Hence the total is Θ(n log n) for a constant base and the usual rounding.</p>`),
      topic('Master theorem in the form from the lecture', 'Master theorem', '43–60',
        'When f(n) = nᵈ, the ratio of the work of the children to the work of the parent is immediately a/bᵈ. Compare it with 1 and you know which case applies.', `
        <p>For a equal subproblems, compare the sum of their work with the work in the parent call. The ratio R tells whether the cost changes when descending one level.</p>
        ${equation('R =', fraction(['a·f(', fraction('n', 'b'), ')'], 'f(n)'))}
        <p>For ${notation('f(n) =', power('n', 'd'))} the factor n<sup>d</sup> cancels and what remains is ${notation('R =', fraction('a', power('b', 'd')))}.</p>
        ${table(['Condition', 'T(n)'], [
          ['R ≤ K &lt; 1', 'Θ(f(n))'], ['R ≥ K &gt; 1', 'Θ(n<sup>log<sub>b</sub>a</sup>)'],
          ['a·f(n/b) = f(n)', 'Θ(f(n)·log<sub>b</sub> n)']
        ], 'The three cases of the master theorem')}
        ${worked('Master theorem', [
          'Read off a = 3, b = 2 and f(n) = n².',
          'Compute R = 3(n/2)²/n² = 3/4. With K = 3/4 the first condition holds.',
          'Hence <strong>T(n) = Θ(n²)</strong>. For a solution of this type, the ratio, the condition and the conclusion are enough.'
        ], { lab: "master" })}
        ${fast('For f(n) = n<sup>d</sup> write R = a/b<sup>d</sup> directly. When f(n) involves log n, substitute f(n/b) in full. If R only tends towards 1 or the subproblems have different sizes, use a tree or substitution.')}`)
    ]
  },
  P03: {
    englishTitle: 'Recurrences II',
    intro: 'For T(n−1), T(n−2) and constant coefficients, use the shift operator L and the annihilator. If T(n−1) is accompanied only by a known added term, immediately consider unrolling into a sum.',
    topics: [
      topic('Shift operator L and the homogeneous part', 'Shift operator and homogeneous recurrences', '8–33',
        'To check for the root 1, just add up the coefficients of the characteristic polynomial. If the sum is 0, the polynomial has the factor L−1.', `
        <p>L shifts the sequence by one term, so ${notation(subscript('(LT)', 'n'), '=', subscript('T', 'n+1'))}. For the recurrence ${notation('T(n) =', subscript('a', 1), 'T(n−1) +', subscript('a', 2), 'T(n−2)')} move the terms to the same side and read off the characteristic polynomial.</p>
        ${equation('Q(L) =', power('L', 2), '−', subscript('a', 1), 'L −', subscript('a', 2))}
        <p>A root r ≠ 0 of multiplicity m gives the term ${notation('(', subscript('c', 0), '+', subscript('c', 1), 'n + … +', subscript('c', 'm−1'), power('n', 'm−1'), ')', power('r', 'n'))}. The initial conditions determine the constants.</p>
        ${worked('Double root', [
          'From T(n) = 2T(n−1) − T(n−2) you get Q(L) = L² − 2L + 1 = (L−1)².',
          'Hence T(n) = (A + Bn)·1<sup>n</sup> = A + Bn. T(0) = 0 gives A = 0.',
          'T(1) = 1 gives B = 1. So T(n) = n, which you verify in the recurrence as 2(n−1) − (n−2) = n.'
        ], { task: "Solve T(n) = 2T(n−1) − T(n−2), with T(0) = 0 and T(1) = 1." })}
        ${fast('For a monic quadratic polynomial, first try integer roots whose product is the constant term and whose sum is the opposite of the coefficient of L. Try L = 1 by adding the coefficients. If a root turns out to be zero, check the initial indices separately.')}`),
      topic('Nonhomogeneous part and repeated factors', 'Nonhomogeneous recurrences and repeated roots', '34–71',
        'When the same factor appears once more, add a term with one more power of n beside the same power. For (L−r)² write (A+Bn)rⁿ.', `
        <p>A term p<sub>d</sub>(n)·a<sup>n</sup> with a polynomial of degree d is annihilated by (L−a)<sup>d+1</sup>, for a ≠ 0. So a constant gives L−1, the term n gives (L−1)², and n·2<sup>n</sup> gives (L−2)². For a sum, first combine the terms with the same base. Multiply the annihilator of the right-hand side by the homogeneous Q(L). For additional initial values, use the original recurrence.</p>
        ${worked('Annihilator method', [
          'Let T(n) = 4T(n−1) − 3T(n−2) + 2, T(0) = 0, T(1) = 1. The homogeneous Q(L) = L² − 4L + 3 = (L−1)(L−3).',
          'The constant 2 adds another L−1. The general form is T(n) = A + Bn + C·3<sup>n</sup>.',
          'From the recurrence, T(2) = 4·1 − 3·0 + 2 = 6. The three equations are A+C=0, A+B+3C=1 and A+2B+9C=6.',
          'Consecutive differences give B+2C=1 and B+6C=5. Subtract them: 4C=4, so C=1, B=−1 and A=−1. Hence <strong>T(n) = 3<sup>n</sup> − n − 1</strong>.'
        ], { lab: "annihilator" })}
        ${fast('For the form A + Bn + C·r<sup>n</sup>, subtract adjacent equations. A vanishes immediately, and the second subtraction removes B. This avoids a larger system.')}`),
      topic('Summation or change of variables', 'Summation and change of variables', '72–85',
        'Can you reach the base by subtracting 1? Unroll the first few steps, find the pattern and add up the added terms.', `
        <p>For T(n) = T(n−1) + g(n), unroll down to the base. If the base is T(0), the first added value is g(1). If the base is T(1), the sum starts with g(2). For ${notation('g(i) =', fraction(1, 'i'))} you get a harmonic sum Θ(log n), and for g(i) = log i you get log(n!) = Θ(n log n).</p>
        ${worked('Change of variables with √n', [
          'Introduce a new variable i so that the logarithm of the original argument becomes i.'
            + equation('n =', power(2, 'i'), ' , t(i) = T(', power(2, 'i'), ')'),
          'Taking the square root halves the exponent. Substitute the new argument size and the processing cost.'
            + equation(root('n'), '=', power(2, fraction('i', 2)), ' ⇒ t(i) = 2t(', fraction('i', 2), ') + i'),
          'On every level the cost is of the same order.' + equation('R =', fraction([2, '·', fraction('i', 2)], 'i'), '= 1')
            + 'Hence t(i) ∈ Θ(i log i). With i = log₂ n you get <strong>Θ(log n · log log n)</strong>.'
        ], { task: "Determine the order of growth of T(n) = 2T(√n) + log₂ n." })}
        ${fast('For T(n/b), the transformation n = b<sup>i</sup> gives t(i−1). If only Θ is asked for and the conditions from P02 hold, apply the master theorem directly. For an exact form or a requested annihilator, show the transformation and convert the result back to n.')}`)
    ]
  },
  P04: {
    englishTitle: 'Dynamic Programming',
    intro: 'In dynamic programming, first say what a cell represents. Then write down the base case and the last possible choice. The final cell gives the value, and the path to it shows how to obtain a concrete solution.',
    topics: [
      topic('States, base cases and memoization', 'States, base cases and memoization', '4–13',
        'Before the table, say in one sentence what a cell means. From that sentence you can usually read off the base values immediately.', `
        <p>A state is a smaller subproblem whose result you can reuse. Memoization stores the result after the first recursive computation. Iterative DP fills in the same states from known bases towards the more complex ones.</p>
        ${equation(subscript('F', 0), '= 0,', subscript('F', 1), '= 1,', subscript('F', 'i'), '=', subscript('F', 'i−1'), '+', subscript('F', 'i−2'))}
        ${worked('Fibonacci from base to result', [
          'Start with F₀ = 0 and F₁ = 1. The first unknown value is F₂ = 1 + 0 = 1.',
          'In the next two states, substitute the numbers already computed. F₃ = 1 + 1 = 2 and F₄ = 2 + 1 = 3.',
          'The last two numbers give F₅ = 3 + 2 = <strong>5</strong>.'
        ], { task: 'Using the base cases and the recursive formula, determine F₅.' })}
        ${fast('If you only care about Fₙ, the last two numbers are enough. You perform the same Θ(n) steps with Θ(1) extra space. For tasks that ask for a reconstruction, keep the decisions or the table for the traceback.')}`),
      topic('Edit distance and alignment length', 'Edit distance and string alignment', '15–34',
        'During the traceback, add the value of the predecessor and the cost of the move. If you obtain the current cell, that step is part of an optimal alignment.', `
        <p>E(i,j) is the distance between the prefixes of A and B of lengths i and j. In the row for empty A write E(0,j) = j. In the column for empty B write E(i,0) = i. Every operation costs 1, a match 0.</p>
        ${equation('E(i,j) = min{ E(i−1,j)+1, E(i,j−1)+1, E(i−1,j−1)+[', subscript('a', 'i'), '≠', subscript('b', 'j'), '] }')}
        ${worked('Edit distance', [
          'In E(1,1) take the diagonal at no cost because A = A. So the value is 0. In E(1,2) and E(2,1), an insertion or deletion costs 1.',
          'E(2,2) = min{1+1, 1+1, 0+1} = 1. The diagonal step replaces B with the letter C.',
          'The path (2,2) → (1,1) → (0,0) has 2 steps. The distance is <strong>1</strong>, and the alignment AB / AC has <strong>2 columns</strong>.'
        ], { lab: "edit" })}
        <p>During the traceback you may only move to a predecessor that, together with the move cost, gives the current minimum. If there is a tie, follow the priority given in the question. If the number of optimal alignments is asked for, add up the numbers of ways only from all optimal predecessors, with 1 on the borders. The time is Θ(mn), or Θ(n²) when both strings have length Θ(n).</p>
        ${fast('When only the length of the alignment is asked for, count the traceback steps without printing the strings. Every step gives a column, including a diagonal at no cost. For the distance alone, two rows suffice in an implementation.')}`),
      topic('Longest common subsequence (LCS)', 'Longest common subsequence (LCS)', '36–52',
        'In the table, count characters, and during the traceback record them only when they match. At the end, reverse the record to obtain the subsequence.', `
        <p>A subsequence keeps the order, so characters may be skipped. In c(i,j) store the length of the LCS of the prefixes. The borders are 0. For equal last characters take the diagonal + 1. For different ones take the larger of the results above and to the left.</p>
        ${worked('Longest common subsequence', [
          'Both strings start with A, so the first equal pair gives c(1,1) = 1.',
          'A common A and then C gives 2 for the corresponding prefixes. A and then B also gives 2.',
          'The last characters C and B are different, so in the final cell you take max(2,2) = 2. Tracing back through the first option gives AC, through the second AB.'
        ], { lab: "lcs" })}
        <p>During the traceback, record a character only on a match and then reverse the resulting order. The number of paths through the table need not be the number of distinct LCSs. The time is Θ(mn).</p>
        ${fast('If editing allows only insertions and deletions, keep the LCS of length c and use m+n−2c. When a substitution costs 1, compute the E table.')}`),
      topic('Optimal parenthesization of a matrix product', 'Matrix chain multiplication', '55–81',
        'For three matrices, write down only the two parenthesis positions. In the second multiplication use the dimensions of the resulting product.', `
        <p>A<sub>i</sub> has dimensions p<sub>i−1</sub> × p<sub>i</sub>. m[i,j] holds the smallest cost, and in s[i,j] it is worth storing the split position k. Start from m[i,i] = 0 and fill in chains of increasing length.</p>
        ${equation('m[i,j] =', subscript('min', 'i≤k<j'), '{ m[i,k] + m[k+1,j] +', subscript('p', 'i−1'), '·', subscript('p', 'k'), '·', subscript('p', 'j'), ' }')}
        ${worked('Parenthesizing a matrix product', [
          'm[1,2] = 3·1·2 = 6 and m[2,3] = 1·2·1 = 2.',
          'For k = 1 the cost is 0 + 2 + 3·1·1 = 5. For k = 2 it is 6 + 0 + 3·2·1 = 12.',
          'The minimum is <strong>5</strong>, s[1,3] = 1, so the solution is <strong>A₁(A₂A₃)</strong>.'
        ], { task: "Determine the optimal parenthesization and the number of scalar multiplications for p = [3, 1, 2, 1]." })}
        ${fast('For three matrices write only the two possible splits. For four or more, fill in the triangle m along the diagonals and write k next to every value. Searching all parenthesizations grows quickly, while the table method takes Θ(n³) with Θ(n²) space.')}`),
      topic('Extra tasks · grid, consecutive sum and increasing subsequence', 'Grid paths, maximum subarray and longest increasing subsequence (LIS)', '83–85',
        'For the consecutive sum, at every position compare continuing the old interval with a new start. Then take the largest value among all endings.', `
        <ul>
          <li><strong>Grid.</strong> Start with D(0,0) = 1 and in every cell write the sum of the states above and to the left.</li>
          <li><strong>Consecutive sum.</strong> For a non-empty interval ending at i, compare the new start A<sub>i</sub> with the continuation M(i−1)+A<sub>i</sub>.</li>
          <li><strong>Strictly increasing subsequence.</strong> For L(i), add 1 to the best predecessor L(j) with j &lt; i and A<sub>j</sub> &lt; A<sub>i</sub>. If there is none, L(i) = 1.</li>
        </ul>
        ${worked('Number of paths through a grid', [
          'A 3 × 3 grid of nodes requires exactly 2 steps right and 2 down.',
          'Choose the positions of the two down steps among the four steps.' + equation('C(4,2) =', fraction('4·3', '2·1'), '= 6')
        ], { task: 'How many shortest paths are there from the top-left to the bottom-right node in a 3 × 3 grid without obstacles?' })}
        ${worked('Maximum consecutive sum', [
          'Start with M(1) = −2. At 3 start a new interval, because 3 &gt; −2 + 3.',
          'Continue to −1, then to 4. The states are 2 and 6. The last −5 lowers the last state to 1.',
          'The largest state is <strong>6</strong>, on the interval [3, −1, 4].'
        ], { task: 'Find a non-empty consecutive interval of maximum sum in [−2, 3, −1, 4, −5].' })}
        ${worked('Strictly increasing subsequence', [
          'For the first two terms 3 and 1, L(1) = L(2) = 1. Term 2 can only extend the subsequence ending at 1, so L(3) = 2.',
          'Both 5 and 4 can extend the subsequence [1, 2], so L(4) = L(5) = 3.',
          'The maximum is <strong>3</strong>. One longest subsequence is [1, 2, 4].'
        ], { task: 'Determine the length of the longest strictly increasing subsequence in [3, 1, 2, 5, 4].' })}
        ${fast('For a grid without obstacles and with only two directions, use combinations. For the length of a strictly increasing subsequence, when the method is not prescribed, maintain the smallest ending for each length. In [3, 1, 2, 5, 4] the array changes [3] → [1] → [1,2] → [1,2,5] → [1,2,4]. Replace the first ending ≥ the new number or append it at the end. Binary search gives O(n log n). For a concrete sequence, store predecessors or use DP.')}`)
    ]
  },
  P05: {
    englishTitle: 'Greedy Algorithms',
    intro: 'A greedy algorithm makes one local choice per step. In a task, first recognize which goal is being optimized and whether you may split items. A rule that works for one variant easily fails in another.',
    topics: [
      topic('Activity selection', 'Activity selection', '5–17',
        'Sort by finish time. After each selection remember only its finish time and compare it with the start of the next activity.', `
        <p>For the largest number of non-overlapping activities, sort by finish time f<sub>i</sub>. Choose the earliest-finishing compatible activity, with s<sub>i</sub> ≥ f<sub>last</sub> if touching at a boundary is allowed. For the proof, replace the first activity in an optimal schedule by the one with the earlier finish. The rest of the schedule still fits.</p>
        ${worked('Activity selection', [
          'By finish time the order is A, C, B, D. Take A with f = 3.',
          'C starts at 3, so take it. B starts at 2, so skip it.',
          'D starts at 4, when C ends. The schedule <strong>A, C, D</strong> has 3 activities.'
        ], { task: "Select the maximum number of non-overlapping activities. A = (1,3), B = (2,5), C = (3,4), D = (4,6)." })}
        ${fast('On paper, track one number, the finish time of the last chosen activity. If the input is already sorted by finish time, a single pass is enough. For a task with a profit per activity, this rule alone does not prove optimality.')}`),
      topic('Huffman code and compression percentage', 'Huffman coding and compression savings', '19–30',
        'For the total number of bits, add up the weights of all merges. Every merge lengthens the code of all leaves below it by one bit.', `
        <p>Merge the two nodes of smallest frequencies into a parent, and put the sum back among the remaining weights. Repeat until a single root remains. You read the code from the root towards a leaf, for example left 0 and right 1. The code length δ<sub>i</sub> equals the depth of the leaf.</p>
        ${equation('C =', sum('i=1', 'n'), subscript('f', 'i'), '·', subscript('δ', 'i'))}
        <p>For absolute frequencies, C is the total number of bits. For probabilities, C is the average number of bits per character. You get the share of the original size by dividing the encoded size by the original size.</p>
        ${worked('Huffman code', [
          'Merge 5+7 = 12. What remains is 10 and 12, so merge them into 22.',
          'The sum of the merge weights is 12+22 = <strong>34 bits</strong>.',
          'Checking with the codes C=0, A=10, B=11 gives 10·1 + 5·2 + 7·2 = 34 bits.'
        ], { lab: "huffman" })}
        ${fast('If only the cost is asked for, add up the merge weights. Every merge lengthens the code of all leaves below it by one bit. Ties can change the codes, while the optimal cost stays the same.')}
        ${worked('Huffman · equally frequent characters', [
          'Put down 10 ones. You get five merges of weight 2, then two of weight 4, one of 6 and finally 10.',
          'The sum is 5·2 + 2·4 + 6 + 10 = 34, that is 3.4 bits per character.',
          'The encoded content takes 3.4/8 = <strong>42.5%</strong> of the original size. The reduction is <strong>57.5%</strong> if we ignore the header and padding to a byte.'
        ], { lab: "huffmanEqual" })}`),
      topic('0–1 knapsack and fractional knapsack', '0–1 knapsack and fractional knapsack', '32–57',
        'May you take half of an item? Then sort the value/weight ratios. If you must take the whole item, compare taking it with skipping it in the DP table.', `
        <p>For whole items, V(i,j) means the best value from the first i items with capacity j. The borders are 0. If j &lt; w<sub>i</sub>, copy V(i−1,j). Otherwise compare V(i−1,j) and V(i−1,j−w<sub>i</sub>)+v<sub>i</sub>. In both cases use the previous row so that an item can enter at most once.</p>
        ${worked('0–1 knapsack', [
          'With the first two items V(2,6) = 8. With capacity 2 you can take only the first, so V(2,2) = 1.',
          'For the third, compare skipping, 8, with taking, 8+V(2,2) = 9.',
          'Take items 1 and 3. The weight is 6, and the value <strong>9</strong>.'
        ], { task: "For W = 6 and items (weight, value) (2,1), (3,7), (4,8) determine the maximum value of the 0–1 knapsack." })}
        <p>In the fractional knapsack you may take part of an item. Sort the items by value per unit of weight. Exchanging the same weight in favour of a larger ratio preserves the capacity and increases the value.</p>
        ${equation(subscript('r', 'i'), '=', fraction(subscript('v', 'i'), subscript('w', 'i')))}
        ${worked('Fractional knapsack', [
          'Sort the items by value per unit of weight.' + equation(fraction(10, 2), '= 5,', fraction(9, 3), '= 3,', fraction(8, 4), '= 2'),
          'The first two items take 2 + 3 = 5 units of weight. 1 unit of capacity remains, which is a quarter of the third item.',
          'Add up the values of the whole items and of the chosen fraction.' + equation('10 + 9 +', fraction(1, 4), '· 8 = 21')
        ], { task: 'For W = 6 and pairs (weight, value) (2,10), (3,9), (4,8) determine the optimal value of the fractional knapsack.' })}
        ${fast('For 0–1 with two or three items you can compare all sets that fit, if the task asks only for the optimum. When it asks for the table, use V(i,j). If an implementation needs only the value, the one-dimensional DP iterates over the capacity from W down to w<sub>i</sub>.')}`),
      topic('Restaurant problem', 'Restaurant placement problem', '58–60',
        'Once you choose location i, the neighbouring i−1 drops out. So add the profit to the best solution up to i−2 and compare it with skipping location i.', `
        <p>If the locations are 1 km apart and two restaurants must be at least 2 km apart, adjacent locations are incompatible. In M(i) store the best profit up to i. Compare M(i−1) when skipping and p<sub>i</sub>+M(i−2) when choosing, with M(0)=0 and M(1)=p₁ for positive profits.</p>
        ${worked('Restaurant problem', [
          'M(1)=4 i M(2)=max(4,5)=5.',
          'M(3)=max(5,4+4)=8. M(4)=max(8,5+7)=12.',
          'At 4 taking won, so go back to 2. There too taking wins. Locations 2 and 4 give <strong>12</strong>.'
        ], { task: "For profits [4, 5, 4, 7] choose the locations of maximum total profit with at least 2 km between restaurants. The locations are 1 km apart." })}`)
    ]
  },
  P06: {
    englishTitle: 'Amortized Analysis',
    intro: 'Amortized analysis bounds the cost of an entire sequence of operations. An individual operation may be expensive, but you must explain how many times such a cost actually occurs.',
    topics: [
      topic('Aggregate counting · stack, counter and STACKCOPY', 'Aggregate analysis of stacks and binary counters', '4–16, 24',
        'When counting from zero, the bit with index i flips once every 2ⁱ increments. For n steps, count the full blocks of size 2ⁱ.', `
        <p>On an empty stack every element is added once and removed at most once. If there are p PUSH operations and q actual removals, q ≤ p, so the cost is p+q ≤ 2p ≤ 2n. MULTIPOP(k) from a stack of height s performs min(k,s) removals. If a copy of a stack of capacity k is made every k operations, the extra work is at most k⌊n/k⌋ ≤ n.</p>
        ${worked('Binary counter increments', [
          '000 → 001 → 010 → 011 → 100. By increments that is 1, 2, 1 and 3 flips.',
          'Bit by bit, compute ⌊4/1⌋ + ⌊4/2⌋ + ⌊4/4⌋ = 4+2+1 = <strong>7</strong>.',
          'In general, bit i is flipped ⌊n/2<sup>i</sup>⌋ times starting from all zeros. The geometric sum gives a total of less than 2n, that is O(1) amortized.'
        ], { lab: "counter" })}
        ${fast('For the sum of flips over n increments from 0, count bit by bit if n exceeds a few steps. For one specific change, read how many trailing ones turn into zeros and check whether a bit turns into a one.')}`),
      topic('Accounting method and potential method', 'Accounting and potential methods', '17–35',
        'Always write potential after minus potential before. A drop in potential covers part of the actual cost, just like spending stored credit.', `
        <p>In the accounting method, charge the surplus in advance and show that the credit is non-negative at every moment. For the stack, charge PUSH = 2, POP and MULTIPOP = 0. One unit stays on the element for its removal. For the counter, charge 2 for a 0→1 transition and spend the credit on 1→0.</p>
        ${equation(subscript('a', 'i'), '=', subscript('c', 'i'), '+ Φ(', subscript('D', 'i'), ') − Φ(', subscript('D', 'i−1'), ')')}
        <p>In the sum, the inner differences cancel, leaving Σa = Σc + Φ<sub>n</sub> − Φ₀. For an empty start take Φ₀ = 0 and prove Φ ≥ 0. For the stack use Φ = number of elements, for the counter Φ = number of ones.</p>
        ${worked('Potential of a binary counter', [
          'The actual cost is c = 3. Two ones become zeros, one zero becomes a one.',
          'The potential changes from 2 to 1, so ΔΦ = −1.',
          'The amortized cost is a = 3 − 1 = <strong>2</strong>.'
        ], { task: "For the increment 011 → 100 compute the actual and amortized cost, with Φ = number of ones." })}
        ${fast('For the counter, the 1→0 transitions cancel between the actual cost and the drop in potential. What remains is a = 2·number of 0→1 transitions. If the counter overflows, that number is 0.')}`),
      topic('Dynamic table with expansion and contraction', 'Dynamic table expansion and contraction', '37–63',
        'When you have just filled the table, you write a single element. Copying occurs at the next insertion into an already full table.', `
        <p>The number of elements is num, the capacity is size. The load factor shows what part of the capacity is occupied. You expand when the table is full before INSERT. When expanding, you copy the old elements and add the new one.</p>
        ${equation('α =', fraction('num', 'size'))}
        <p>For insertions alone, add n basic writes and the geometric sum of copying. The total cost is less than 3n.</p>
        <p>For deletions, the contraction threshold ${notation(fraction(1, 4))} leaves a gap to the expansion threshold. In the example from the slides, check it before DELETE. When contracting, you copy the remaining elements. Check the potential for the state before and after the operation.</p>
        ${table(['Load', 'Potential Φ'], [
          [notation('α ≥', fraction(1, 2)), notation('2·num − size')],
          [notation('α <', fraction(1, 2)), notation(fraction('size', 2), '− num')]
        ], 'Potential of a table with insertion and deletion')}
        ${worked('Table expansion and contraction', [
          'INSERT from (8,8) to (9,16): c = 8+1, Φ before = 8, Φ after = 2. So a = 9+2−8 = <strong>3</strong>.',
          'DELETE from (4,16), with threshold 1/4 before deletion: afterwards it is (3,8), c = 1+3. Φ before = 8−4 = 4, Φ after = 4−3 = 1. So a = 4+1−4 = <strong>1</strong>.',
          'If the task uses the threshold 1/4 after deletion, the example is (5,16) → (4,8). Then c=5, Φ before=3, Φ after=0, so a=<strong>2</strong>.'
        ], { task: "Compute the amortized cost of INSERT from (8,8) and DELETE from (4,16). The pair denotes (num,size). For DELETE check the threshold 1/4 before deletion." })}
        ${fast('For the complexity of a sequence of INSERTs alone, it suffices to write n basic insertions plus the geometric sum of copying. For a specific amortized cost, make a table with the state before and after, the actual cost and the potential difference.')}`),
      topic('Extra task · ADD and DECREMENT', 'Amortized cost of add and decrement operations', '64–67',
        'In DECREMENT, look at how many entries were visited. The value of each drops by 1, so the drop in potential covers the cost of the traversal.', `
        <p>ADD creates a node with value 2. DECREMENT traverses the list, decrements every node and deletes zeros. Each inserted node is processed at most twice, so all n calls cost O(n) in total.</p>
        ${worked('Potential of ADD and DECREMENT', [
          'Two additions give the states [] → [2] → [2,2]. The potentials are 0, 2 and 4. Each addition has a = 1+2 = 3.',
          'Two decrements give [2,2] → [1,1] → []. Each visits two nodes and lowers Φ by 2, so a = 2−2 = 0 if the deletion is included in the cost of the visit.',
          'In total c = 1+1+2+2 = 6 and a = 3+3+0+0 = 6. If the question also charges the deletion separately, include it in c and do not carry over the value a = 0 without checking.'
        ], { task: "Starting from an empty list, perform ADD, ADD, DECREMENT, DECREMENT. Use Φ equal to the sum of the values in the list." })}`)
    ]
  }
};

