export interface TopicGuide {
  slug: string;
  name: string;
  intro: string;
  keyConcepts: { title: string; definition: string }[];
  complexity: { operation: string; time: string; space: string }[];
  codeExample: { title: string; language: string; code: string; explanation: string };
  commonMistakes: string[];
  relatedTopics: { slug: string; name: string }[];
}

export const LEARNING_GUIDES: Record<string, TopicGuide> = {
  arrays: {
    slug: 'arrays',
    name: 'Arrays',
    intro: 'Arrays store elements in contiguous memory locations, giving constant-time O(1) index access. Nearly every interview pattern builds on array traversal, prefix sums, sorting, or two pointers.',
    keyConcepts: [
      { title: 'Contiguous Memory', definition: 'Elements sit side by side in memory so arr[i] is computed directly in O(1).' },
      { title: 'In-Place Modification', definition: 'Mutating the array without allocating a second copy keeps extra space O(1).' },
      { title: 'Subarray vs Subsequence', definition: 'A subarray is contiguous; a subsequence keeps relative order but may skip elements.' },
    ],
    complexity: [
      { operation: 'Access by index', time: 'O(1)', space: 'O(1)' },
      { operation: 'Search (unsorted)', time: 'O(n)', space: 'O(1)' },
      { operation: 'Append (amortized)', time: 'O(1)', space: 'O(1)' },
      { operation: 'Insert / Delete middle', time: 'O(n)', space: 'O(1)' },
    ],
    codeExample: {
      title: "Kadane's Algorithm (Maximum Subarray Sum)",
      language: 'python',
      code: `def max_subarray(nums):\n    curr = best = nums[0]\n    for x in nums[1:]:\n        # Either extend the current subarray or start fresh at x\n        curr = max(x, curr + x)\n        best = max(best, curr)\n    return best`,
      explanation: 'At every index we decide whether to extend the previous subarray or start a new one at x. Maintaining both curr and best yields O(n) time and O(1) space.',
    },
    commonMistakes: [
      'Initializing best_sum to 0 instead of nums[0] (breaks when all numbers are negative).',
      'Off-by-one errors when iterating indices with range(len(nums) - 1) vs range(len(nums)).',
      'Modifying a list while iterating over it directly.',
    ],
    relatedTopics: [
      { slug: 'prefix-sum', name: 'Prefix Sum' },
      { slug: 'two-pointers', name: 'Two Pointers' },
      { slug: 'sliding-window', name: 'Sliding Window' },
    ],
  },
  strings: {
    slug: 'strings',
    name: 'Strings',
    intro: 'Strings are sequences of characters. In Python and Java they are immutable, so repeated concatenation in a loop can become O(n^2) unless you use a list/StringBuilder.',
    keyConcepts: [
      { title: 'Immutability', definition: 'Building strings with + in a loop allocates a new string every iteration.' },
      { title: 'Character Frequency Map', definition: 'Counting letters with an array of size 26 or hash map solves anagram and window problems.' },
      { title: 'Palindrome Symmetry', definition: 'A string reads the same forward and backward when mirrored around its center.' },
    ],
    complexity: [
      { operation: 'Index lookup', time: 'O(1)', space: 'O(1)' },
      { operation: 'Slice / Substring', time: 'O(k)', space: 'O(k)' },
      { operation: 'Join list of chars', time: 'O(n)', space: 'O(n)' },
    ],
    codeExample: {
      title: 'Two-Pointer Palindrome Check',
      language: 'python',
      code: `def is_palindrome(s):\n    left, right = 0, len(s) - 1\n    while left < right:\n        while left < right and not s[left].isalnum():\n            left += 1\n        while left < right and not s[right].isalnum():\n            right -= 1\n        if s[left].lower() != s[right].lower():\n            return False\n        left += 1\n        right -= 1\n    return True`,
      explanation: 'Skipping non-alphanumeric characters and comparing lowercase endpoints checks palindromes in O(n) time and O(1) extra space.',
    },
    commonMistakes: [
      'Forgetting case sensitivity or punctuation/whitespace trimming.',
      'Repeated string concatenation inside loops causing O(n^2) runtime.',
    ],
    relatedTopics: [
      { slug: 'two-pointers', name: 'Two Pointers' },
      { slug: 'hashing', name: 'Hashing' },
      { slug: 'sliding-window', name: 'Sliding Window' },
    ],
  },
  searching: {
    slug: 'searching',
    name: 'Searching',
    intro: 'Binary search cuts the search space in half each step, turning O(n) linear scans into O(log n) lookups on sorted arrays or monotonic predicates.',
    keyConcepts: [
      { title: 'Monotonic Predicate', definition: 'Binary search works on any condition that transitions cleanly from False to True (or vice versa).' },
      { title: 'Lower / Upper Bound', definition: 'Finding the first or last occurrence of a value in a sorted array with duplicates.' },
    ],
    complexity: [
      { operation: 'Linear Search', time: 'O(n)', space: 'O(1)' },
      { operation: 'Binary Search', time: 'O(log n)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'Iterative Binary Search',
      language: 'python',
      code: `def binary_search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1`,
      explanation: 'Using lo <= hi ensures the single-element interval is checked. Using lo + (hi - lo) // 2 avoids integer overflow in C++/Java.',
    },
    commonMistakes: [
      'Infinite loops from setting lo = mid instead of lo = mid + 1.',
      'Using < instead of <= when searching closed intervals [lo, hi].',
    ],
    relatedTopics: [
      { slug: 'arrays', name: 'Arrays' },
      { slug: 'sorting', name: 'Sorting' },
      { slug: 'bst', name: 'BST' },
    ],
  },
  sorting: {
    slug: 'sorting',
    name: 'Sorting',
    intro: 'Sorting orders elements to simplify duplicate detection, two pointers, binary search, and greedy interval algorithms.',
    keyConcepts: [
      { title: 'Stable vs Unstable', definition: 'Stable sorts preserve the relative order of equal keys (e.g. Merge Sort, Timsort).' },
      { title: 'Custom Comparators', definition: 'Sorting pairs/intervals by start time or end time is central to greedy problems.' },
      { title: 'Partitioning', definition: 'Grouping elements by category (e.g. Dutch National Flag) runs in O(n).' },
    ],
    complexity: [
      { operation: 'Merge Sort', time: 'O(n log n)', space: 'O(n)' },
      { operation: 'Quick Sort (avg)', time: 'O(n log n)', space: 'O(log n)' },
      { operation: 'Counting Sort', time: 'O(n + k)', space: 'O(k)' },
    ],
    codeExample: {
      title: 'Dutch National Flag (Sort Colors)',
      language: 'python',
      code: `def sort_colors(nums):\n    lo = mid = 0\n    hi = len(nums) - 1\n    while mid <= hi:\n        if nums[mid] == 0:\n            nums[lo], nums[mid] = nums[mid], nums[lo]\n            lo += 1; mid += 1\n        elif nums[mid] == 1:\n            mid += 1\n        else:\n            nums[mid], nums[hi] = nums[hi], nums[mid]\n            hi -= 1`,
      explanation: 'Three pointers partition 0s to the left, 1s in the middle, and 2s to the right in a single pass.',
    },
    commonMistakes: [
      'Incrementing mid after swapping with hi (the newly swapped element has not been inspected yet).',
      'Forgetting that sorting changes original indices unless you store (value, index) pairs.',
    ],
    relatedTopics: [
      { slug: 'searching', name: 'Searching' },
      { slug: 'greedy', name: 'Greedy' },
      { slug: 'heap', name: 'Heap' },
    ],
  },
  hashing: {
    slug: 'hashing',
    name: 'Hashing',
    intro: 'Hash maps and hash sets trade O(n) memory for O(1) average lookup, insert, and delete, often cutting O(n^2) brute force down to O(n).',
    keyConcepts: [
      { title: 'Complement Lookup', definition: 'Store previously seen values so you can check if (target - x) already exists.' },
      { title: 'Frequency Counting', definition: 'Count occurrences with a dict/Counter to detect duplicates or anagrams.' },
    ],
    complexity: [
      { operation: 'Lookup / Insert / Delete (avg)', time: 'O(1)', space: 'O(n)' },
      { operation: 'Worst case (collisions)', time: 'O(n)', space: 'O(n)' },
    ],
    codeExample: {
      title: 'Two Sum with Hash Map',
      language: 'python',
      code: `def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        comp = target - x\n        if comp in seen:\n            return [seen[comp], i]\n        seen[x] = i`,
      explanation: 'We check the complement before inserting x so an element is never paired with itself.',
    },
    commonMistakes: [
      'Inserting into the map before checking the complement (allows matching index i with itself).',
      'Using unhashable types (like lists) as dictionary keys instead of tuples.',
    ],
    relatedTopics: [
      { slug: 'arrays', name: 'Arrays' },
      { slug: 'strings', name: 'Strings' },
      { slug: 'sliding-window', name: 'Sliding Window' },
    ],
  },
  'linked-lists': {
    slug: 'linked-lists',
    name: 'Linked Lists',
    intro: 'Linked lists chain nodes via pointers. Insertion/deletion at a known node is O(1), while random access takes O(n).',
    keyConcepts: [
      { title: 'Dummy Head Node', definition: 'Simplifies edge cases when inserting or deleting at the head.' },
      { title: 'Fast & Slow Pointers', definition: 'Finds the middle node or detects cycles in O(n) time and O(1) space.' },
    ],
    complexity: [
      { operation: 'Insert at head', time: 'O(1)', space: 'O(1)' },
      { operation: 'Search by value', time: 'O(n)', space: 'O(1)' },
      { operation: 'Reverse in-place', time: 'O(n)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'Reverse a Singly Linked List',
      language: 'python',
      code: `def reverse_list(head):\n    prev, curr = None, head\n    while curr:\n        nxt = curr.next\n        curr.next = prev\n        prev = curr\n        curr = nxt\n    return prev`,
      explanation: 'Save curr.next before rewiring curr.next to prev, then shift both pointers forward.',
    },
    commonMistakes: [
      'Losing the rest of the list by overwriting curr.next before saving it.',
      'Dereferencing None.next on empty or single-node lists.',
    ],
    relatedTopics: [
      { slug: 'two-pointers', name: 'Two Pointers' },
      { slug: 'recursion', name: 'Recursion' },
    ],
  },
  stack: {
    slug: 'stack',
    name: 'Stack',
    intro: 'A Stack follows Last-In, First-Out (LIFO). It is ideal for matching brackets, undo operations, DFS, and monotonic next-greater-element problems.',
    keyConcepts: [
      { title: 'LIFO Ordering', definition: 'The most recently pushed item is always popped first.' },
      { title: 'Monotonic Stack', definition: 'Maintains increasing/decreasing order to answer next-greater queries in O(n).' },
    ],
    complexity: [
      { operation: 'Push / Pop / Peek', time: 'O(1)', space: 'O(n)' },
    ],
    codeExample: {
      title: 'Valid Parentheses',
      language: 'python',
      code: `def is_valid(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return not stack`,
      explanation: 'Push opening brackets and match closing brackets against the stack top. A valid string leaves the stack empty.',
    },
    commonMistakes: [
      'Calling pop() without checking if the stack is empty.',
      'Returning True without verifying the stack is empty at the end.',
    ],
    relatedTopics: [
      { slug: 'queue', name: 'Queue' },
      { slug: 'recursion', name: 'Recursion' },
    ],
  },
  queue: {
    slug: 'queue',
    name: 'Queue',
    intro: 'A Queue follows First-In, First-Out (FIFO). It powers Breadth-First Search (BFS), task scheduling, and sliding-window maximum (via deque).',
    keyConcepts: [
      { title: 'FIFO Ordering', definition: 'Items leave in the exact order they arrived.' },
      { title: 'Deque', definition: 'Double-ended queue supporting O(1) push and pop at both ends.' },
    ],
    complexity: [
      { operation: 'Enqueue / Dequeue (deque)', time: 'O(1)', space: 'O(n)' },
    ],
    codeExample: {
      title: 'BFS Level Traversal Using deque',
      language: 'python',
      code: `from collections import deque\n\nq = deque([start])\nvisited = {start}\nwhile q:\n    node = q.popleft()\n    for nei in graph[node]:\n        if nei not in visited:\n            visited.add(nei)\n            q.append(nei)`,
      explanation: 'Using collections.deque gives O(1) popleft(), whereas list.pop(0) is O(n).',
    },
    commonMistakes: [
      'Using Python list.pop(0) for large queues (causes O(n^2) total time).',
      'Marking BFS nodes visited when popping instead of when enqueueing (causes duplicates).',
    ],
    relatedTopics: [
      { slug: 'graphs', name: 'Graphs' },
      { slug: 'trees', name: 'Trees' },
      { slug: 'stack', name: 'Stack' },
    ],
  },
  recursion: {
    slug: 'recursion',
    name: 'Recursion',
    intro: 'Recursion solves a problem by reducing it into smaller instances of itself until reaching a base case.',
    keyConcepts: [
      { title: 'Base Case', definition: 'Stops recursion and prevents StackOverflowError / RecursionError.' },
      { title: 'Memoization', definition: 'Caching repeated subproblem results turns exponential trees into polynomial time.' },
    ],
    complexity: [
      { operation: 'Call stack depth', time: 'Varies', space: 'O(depth)' },
    ],
    codeExample: {
      title: 'Memoized Fibonacci',
      language: 'python',
      code: `from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)`,
      explanation: 'Caching collapses O(2^n) repeated calls down to O(n) time and O(n) space.',
    },
    commonMistakes: [
      'Missing or unreachable base case causing infinite recursion.',
      'Recomputing overlapping subproblems without memoization.',
    ],
    relatedTopics: [
      { slug: 'backtracking', name: 'Backtracking' },
      { slug: 'dp', name: 'DP' },
      { slug: 'trees', name: 'Trees' },
    ],
  },
  backtracking: {
    slug: 'backtracking',
    name: 'Backtracking',
    intro: 'Backtracking systematically explores all valid candidates by choosing, recursing, and undoing (backtracking) invalid branches early.',
    keyConcepts: [
      { title: 'Choose -> Explore -> Unchoose', definition: 'Mutate state, recurse, then restore state cleanly.' },
      { title: 'Pruning', definition: 'Skip branches that already violate constraints.' },
    ],
    complexity: [
      { operation: 'State-space search', time: 'Exponential (e.g. O(2^n), O(n!))', space: 'O(depth)' },
    ],
    codeExample: {
      title: 'Binary Strings Without Consecutive 1s',
      language: 'python',
      code: `def generate(n, path=""):\n    if len(path) == n:\n        print(path)\n        return\n    generate(n, path + "0")\n    if not path or path[-1] != "1":\n        generate(n, path + "1")`,
      explanation: 'Trying "0" before "1" guarantees lexicographical order and avoids consecutive "11" branches immediately.',
    },
    commonMistakes: [
      'Appending mutable path directly to results instead of a copy path[:].',
      'Forgetting to undo state changes after the recursive call returns.',
    ],
    relatedTopics: [
      { slug: 'recursion', name: 'Recursion' },
      { slug: 'dp', name: 'DP' },
    ],
  },
  trees: {
    slug: 'trees',
    name: 'Trees',
    intro: 'Binary trees are hierarchical acyclic graphs where each node has at most two children (left and right).',
    keyConcepts: [
      { title: 'DFS Traversals', definition: 'Preorder (root-L-R), Inorder (L-root-R), Postorder (L-R-root).' },
      { title: 'BFS Level Order', definition: 'Visits nodes depth by depth using a queue.' },
    ],
    complexity: [
      { operation: 'Traversal (DFS/BFS)', time: 'O(n)', space: 'O(h) / O(w)' },
    ],
    codeExample: {
      title: 'Maximum Depth of Binary Tree',
      language: 'python',
      code: `def max_depth(root):\n    if not root:\n        return 0\n    return 1 + max(max_depth(root.left), max_depth(root.right))`,
      explanation: 'An empty subtree has depth 0; every non-null node adds 1 to the taller child subtree.',
    },
    commonMistakes: [
      'Confusing edge count height vs node count depth.',
      'Not handling None/empty root.',
    ],
    relatedTopics: [
      { slug: 'bst', name: 'BST' },
      { slug: 'recursion', name: 'Recursion' },
      { slug: 'graphs', name: 'Graphs' },
    ],
  },
  bst: {
    slug: 'bst',
    name: 'BST',
    intro: 'A Binary Search Tree maintains left < root < right for every node, enabling O(h) search, insert, and delete.',
    keyConcepts: [
      { title: 'Inorder Property', definition: 'Inorder traversal of a valid BST always produces sorted values.' },
      { title: 'Range Bounds', definition: 'Validate nodes using (low, high) bounds passed down from ancestors.' },
    ],
    complexity: [
      { operation: 'Search / Insert (balanced)', time: 'O(log n)', space: 'O(log n)' },
      { operation: 'Search / Insert (skewed)', time: 'O(n)', space: 'O(n)' },
    ],
    codeExample: {
      title: 'Validate Strictly Increasing Inorder',
      language: 'python',
      code: `def is_valid_bst_inorder(arr):\n    return all(arr[i] < arr[i + 1] for i in range(len(arr) - 1))`,
      explanation: 'Strict inequality (<) rejects duplicate values that violate strict BST ordering.',
    },
    commonMistakes: [
      'Only comparing a node against its direct children instead of ancestor range bounds.',
      'Allowing <= instead of < for strict BST rules.',
    ],
    relatedTopics: [
      { slug: 'trees', name: 'Trees' },
      { slug: 'searching', name: 'Searching' },
    ],
  },
  heap: {
    slug: 'heap',
    name: 'Heap',
    intro: 'Heaps (priority queues) efficiently track the minimum or maximum element in O(1) peek and O(log n) push/pop.',
    keyConcepts: [
      { title: 'Top-K Pattern', definition: 'Keep a min-heap of size k to find the k largest elements in O(n log k).' },
      { title: 'Python heapq', definition: 'Python provides a min-heap; negate values for a max-heap.' },
    ],
    complexity: [
      { operation: 'Peek min/max', time: 'O(1)', space: 'O(n)' },
      { operation: 'Push / Pop', time: 'O(log n)', space: 'O(n)' },
      { operation: 'Heapify', time: 'O(n)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'Kth Largest Element with Min-Heap',
      language: 'python',
      code: `import heapq\n\ndef kth_largest(nums, k):\n    heap = []\n    for x in nums:\n        heapq.heappush(heap, x)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap[0]`,
      explanation: 'Dropping the smallest whenever size exceeds k guarantees the k largest remain, with the k-th largest at heap[0].',
    },
    commonMistakes: [
      'Using a max-heap when a bounded min-heap of size k is cleaner and faster.',
    ],
    relatedTopics: [
      { slug: 'sorting', name: 'Sorting' },
      { slug: 'greedy', name: 'Greedy' },
    ],
  },
  graphs: {
    slug: 'graphs',
    name: 'Graphs',
    intro: 'Graphs model vertices and edges (directed or undirected, weighted or unweighted) for networks, dependencies, and shortest paths.',
    keyConcepts: [
      { title: 'Adjacency List', definition: 'Preferred sparse representation using O(V + E) memory.' },
      { title: 'Connected Components', definition: 'Count how many DFS/BFS launches are required to visit every vertex.' },
    ],
    complexity: [
      { operation: 'BFS / DFS', time: 'O(V + E)', space: 'O(V)' },
    ],
    codeExample: {
      title: 'Count Connected Components',
      language: 'python',
      code: `def count_components(n, edges):\n    adj = [[] for _ in range(n)]\n    for u, v in edges:\n        adj[u].append(v)\n        adj[v].append(u)\n    seen = set()\n    count = 0\n    for i in range(n):\n        if i not in seen:\n            count += 1\n            stack = [i]\n            seen.add(i)\n            while stack:\n                node = stack.pop()\n                for nei in adj[node]:\n                    if nei not in seen:\n                        seen.add(nei)\n                        stack.append(nei)\n    return count`,
      explanation: 'Each unvisited start node discovers an entire new connected component.',
    },
    commonMistakes: [
      'Forgetting the visited set on cyclic graphs (infinite loop).',
      'Adding only one direction for undirected edges.',
    ],
    relatedTopics: [
      { slug: 'queue', name: 'Queue' },
      { slug: 'trees', name: 'Trees' },
      { slug: 'dp', name: 'DP' },
    ],
  },
  dp: {
    slug: 'dp',
    name: 'DP',
    intro: 'Dynamic Programming solves optimization and counting problems with overlapping subproblems and optimal substructure.',
    keyConcepts: [
      { title: 'State & Transition', definition: 'Define clearly what dp[i] represents and how it derives from smaller states.' },
      { title: 'Bottom-Up Tabulation', definition: 'Fills states iteratively to avoid recursion overhead.' },
    ],
    complexity: [
      { operation: '1D DP (typical)', time: 'O(n)', space: 'O(n) or O(1)' },
      { operation: 'Coin Change', time: 'O(amount * coins)', space: 'O(amount)' },
    ],
    codeExample: {
      title: 'Coin Change (Minimum Coins)',
      language: 'python',
      code: `def coin_change(coins, amount):\n    INF = amount + 1\n    dp = [INF] * (amount + 1)\n    dp[0] = 0\n    for a in range(1, amount + 1):\n        for c in coins:\n            if a >= c:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return -1 if dp[amount] == INF else dp[amount]`,
      explanation: 'Each amount builds on the best already-computed smaller amounts.',
    },
    commonMistakes: [
      'Wrong base case (e.g. forgetting dp[0] = 0).',
      'Using greedy instead of DP for coin change with arbitrary denominations.',
    ],
    relatedTopics: [
      { slug: 'recursion', name: 'Recursion' },
      { slug: 'greedy', name: 'Greedy' },
    ],
  },
  greedy: {
    slug: 'greedy',
    name: 'Greedy',
    intro: 'Greedy algorithms make the locally optimal choice at each step hoping to achieve a global optimum—always verify correctness with an exchange argument.',
    keyConcepts: [
      { title: 'Sort First', definition: 'Most interval greedy problems sort by start or end coordinate.' },
    ],
    complexity: [
      { operation: 'Interval merge', time: 'O(n log n)', space: 'O(n)' },
    ],
    codeExample: {
      title: 'Merge Overlapping Intervals',
      language: 'python',
      code: `def merge_intervals(intervals):\n    intervals.sort()\n    merged = []\n    for s, e in intervals:\n        if not merged or s > merged[-1][1]:\n            merged.append([s, e])\n        else:\n            merged[-1][1] = max(merged[-1][1], e)\n    return merged`,
      explanation: 'Sorting by start time ensures overlaps only occur with the most recent merged interval.',
    },
    commonMistakes: [
      'Overwriting merged[-1][1] = e instead of max(merged[-1][1], e) when one interval sits inside another.',
    ],
    relatedTopics: [
      { slug: 'sorting', name: 'Sorting' },
      { slug: 'dp', name: 'DP' },
    ],
  },
  'bit-manipulation': {
    slug: 'bit-manipulation',
    name: 'Bit Manipulation',
    intro: 'Bitwise operators (&, |, ^, ~, <<, >>) manipulate binary digits directly for O(1) parity checks, masks, and XOR cancellations.',
    keyConcepts: [
      { title: 'XOR Cancellation', definition: 'x ^ x = 0 and x ^ 0 = x, allowing O(1) space duplicate elimination.' },
      { title: 'Lowest Set Bit', definition: 'n & (n - 1) clears the rightmost set 1-bit.' },
    ],
    complexity: [
      { operation: 'Bitwise op', time: 'O(1)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'Single Number via XOR',
      language: 'python',
      code: `def single_number(nums):\n    ans = 0\n    for x in nums:\n        ans ^= x\n    return ans`,
      explanation: 'Every paired value cancels itself out, leaving only the unique number.',
    },
    commonMistakes: [
      'Operator precedence bugs: in C++/Java/Python always parenthesize (x & 1) == 0.',
    ],
    relatedTopics: [
      { slug: 'mathematics', name: 'Mathematics' },
      { slug: 'arrays', name: 'Arrays' },
    ],
  },
  'two-pointers': {
    slug: 'two-pointers',
    name: 'Two Pointers',
    intro: 'Two pointers traverse an array or string from opposite ends or at different speeds to avoid nested loops.',
    keyConcepts: [
      { title: 'Opposite Ends', definition: 'Ideal for sorted pair sums, palindromes, and Container With Most Water.' },
      { title: 'Fast & Slow', definition: 'Ideal for cycle detection and in-place deduplication.' },
    ],
    complexity: [
      { operation: 'Single sweep', time: 'O(n)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'Container With Most Water',
      language: 'python',
      code: `def max_area(h):\n    l, r = 0, len(h) - 1\n    best = 0\n    while l < r:\n        best = max(best, min(h[l], h[r]) * (r - l))\n        if h[l] < h[r]:\n            l += 1\n        else:\n            r -= 1\n    return best`,
      explanation: 'Only moving the shorter line can possibly increase the limiting height as width shrinks.',
    },
    commonMistakes: [
      'Moving the taller pointer instead of the shorter one.',
    ],
    relatedTopics: [
      { slug: 'arrays', name: 'Arrays' },
      { slug: 'sliding-window', name: 'Sliding Window' },
    ],
  },
  'sliding-window': {
    slug: 'sliding-window',
    name: 'Sliding Window',
    intro: 'Sliding window maintains a contiguous range [l, r] and incrementally updates its state as the window slides.',
    keyConcepts: [
      { title: 'Fixed Window', definition: 'Add incoming right item, remove outgoing left item when size reaches k.' },
      { title: 'Variable Window', definition: 'Expand r to include items; shrink l while a constraint is violated.' },
    ],
    complexity: [
      { operation: 'Window scan', time: 'O(n)', space: 'O(1) or O(k)' },
    ],
    codeExample: {
      title: 'Max Sum Subarray of Size K',
      language: 'python',
      code: `def max_sum_k(nums, k):\n    win = sum(nums[:k])\n    best = win\n    for i in range(k, len(nums)):\n        win += nums[i] - nums[i - k]\n        best = max(best, win)\n    return best`,
      explanation: 'Reusing the previous window sum drops time complexity from O(n*k) to O(n).',
    },
    commonMistakes: [
      'Initializing best = 0 instead of the first window sum (fails on all-negative arrays).',
    ],
    relatedTopics: [
      { slug: 'arrays', name: 'Arrays' },
      { slug: 'two-pointers', name: 'Two Pointers' },
    ],
  },
  'prefix-sum': {
    slug: 'prefix-sum',
    name: 'Prefix Sum',
    intro: 'Prefix sums precompute cumulative totals so any subarray sum query [l, r] finishes in O(1) time.',
    keyConcepts: [
      { title: '1-Based Padding', definition: 'Using length n + 1 with P[0] = 0 avoids special casing l = 0.' },
    ],
    complexity: [
      { operation: 'Build', time: 'O(n)', space: 'O(n)' },
      { operation: 'Range query', time: 'O(1)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'Range Sum Query Array',
      language: 'python',
      code: `prefix = [0]\nfor x in nums:\n    prefix.append(prefix[-1] + x)\n\ndef range_sum(l, r):\n    return prefix[r + 1] - prefix[l]`,
      explanation: 'Subtracting prefix[l] removes everything strictly before index l.',
    },
    commonMistakes: [
      'Forgetting the +1 offset in prefix[r + 1] - prefix[l].',
    ],
    relatedTopics: [
      { slug: 'arrays', name: 'Arrays' },
      { slug: 'hashing', name: 'Hashing' },
    ],
  },
  mathematics: {
    slug: 'mathematics',
    name: 'Mathematics',
    intro: 'Number theory basics—GCD, LCM, prime checking, and modular arithmetic—appear frequently in coding assessments.',
    keyConcepts: [
      { title: "Euclid's Algorithm", definition: 'gcd(a, b) = gcd(b, a % b) runs in logarithmic time.' },
      { title: 'Overflow-Safe LCM', definition: 'Divide before multiplying: (a // gcd(a, b)) * b.' },
    ],
    complexity: [
      { operation: 'GCD (Euclid)', time: 'O(log min(a, b))', space: 'O(1)' },
    ],
    codeExample: {
      title: 'GCD and LCM',
      language: 'python',
      code: `import math\n\na, b = 12, 18\ng = math.gcd(a, b)\nl = (a // g) * b\nprint(g, l)`,
      explanation: 'Using integer division before multiplication prevents overflow in fixed-width integer types.',
    },
    commonMistakes: [
      'Using float division / instead of integer division // for LCM.',
    ],
    relatedTopics: [
      { slug: 'bit-manipulation', name: 'Bit Manipulation' },
      { slug: 'dp', name: 'DP' },
    ],
  },
  oop: {
    slug: 'oop',
    name: 'OOP',
    intro: 'Object-Oriented Programming models real-world entities using classes, encapsulation, inheritance, and polymorphism.',
    keyConcepts: [
      { title: 'Encapsulation', definition: 'Keep internal state consistent by updating it only through validated methods.' },
      { title: 'Single Responsibility', definition: 'Each class should own one clear concept and invariant.' },
    ],
    complexity: [
      { operation: 'State method call', time: 'O(1)', space: 'O(1)' },
    ],
    codeExample: {
      title: 'BankAccount Class with Invariant Protection',
      language: 'python',
      code: `class BankAccount:\n    def __init__(self):\n        self._balance = 0\n\n    def deposit(self, amount):\n        if amount > 0:\n            self._balance += amount\n\n    def withdraw(self, amount):\n        if self._balance >= amount:\n            self._balance -= amount\n            return True\n        return False\n\n    def get_balance(self):\n        return self._balance`,
      explanation: 'The invariant balance >= 0 is strictly enforced inside withdraw().',
    },
    commonMistakes: [
      'Allowing negative balances or direct external mutation of internal fields.',
    ],
    relatedTopics: [
      { slug: 'stack', name: 'Stack' },
      { slug: 'queue', name: 'Queue' },
    ],
  },
};
