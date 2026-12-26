import json
from sqlalchemy.orm import Session
from app.models.problem import Topic, ScoringConfig, Problem, TestCase
from app.models.badge import Badge
from app.models.user import User
from app.services.auth_service import hash_password


TOPICS_DATA = [
    {"name": "Arrays", "slug": "arrays", "icon": "array", "description": "Contiguous memory, traversal, prefix sums, subarray problems.", "display_order": 1},
    {"name": "Strings", "slug": "strings", "icon": "string", "description": "Character manipulation, palindromes, anagrams, pattern matching.", "display_order": 2},
    {"name": "Searching", "slug": "searching", "icon": "search", "description": "Linear search, binary search, and search-on-answer patterns.", "display_order": 3},
    {"name": "Sorting", "slug": "sorting", "icon": "sort", "description": "Merge sort, quicksort, counting sort, and interval sorting.", "display_order": 4},
    {"name": "Hashing", "slug": "hashing", "icon": "hash", "description": "Hash maps, sets, frequency counting, and O(1) lookups.", "display_order": 5},
    {"name": "Linked Lists", "slug": "linked-lists", "icon": "list", "description": "Singly/doubly linked nodes, pointers, reversals, cycles.", "display_order": 6},
    {"name": "Stack", "slug": "stack", "icon": "stack", "description": "LIFO structures, valid parentheses, monotonic stacks.", "display_order": 7},
    {"name": "Queue", "slug": "queue", "icon": "queue", "description": "FIFO structures, circular queues, deque, BFS scheduling.", "display_order": 8},
    {"name": "Recursion", "slug": "recursion", "icon": "recursion", "description": "Base cases, call stack, divide and conquer.", "display_order": 9},
    {"name": "Backtracking", "slug": "backtracking", "icon": "backtrack", "description": "State-space exploration, subsets, permutations, pruning.", "display_order": 10},
    {"name": "Trees", "slug": "trees", "icon": "tree", "description": "Binary trees, DFS/BFS traversals, height, diameter.", "display_order": 11},
    {"name": "BST", "slug": "bst", "icon": "bst", "description": "Binary Search Tree ordering, validation, LCA, search.", "display_order": 12},
    {"name": "Heap", "slug": "heap", "icon": "heap", "description": "Priority queues, top-K elements, scheduling.", "display_order": 13},
    {"name": "Graphs", "slug": "graphs", "icon": "graph", "description": "Adjacency lists, BFS, DFS, shortest paths, components.", "display_order": 14},
    {"name": "DP", "slug": "dp", "icon": "dp", "description": "Memoization, tabulation, knapsack, subsequences.", "display_order": 15},
    {"name": "Greedy", "slug": "greedy", "icon": "greedy", "description": "Locally optimal choices, intervals, jump games.", "display_order": 16},
    {"name": "Bit Manipulation", "slug": "bit-manipulation", "icon": "bits", "description": "AND, OR, XOR, bit shifts, and masking.", "display_order": 17},
    {"name": "Two Pointers", "slug": "two-pointers", "icon": "pointers", "description": "Converging pointers, partitioning, container problems.", "display_order": 18},
    {"name": "Sliding Window", "slug": "sliding-window", "icon": "window", "description": "Fixed and variable windows over arrays/strings.", "display_order": 19},
    {"name": "Prefix Sum", "slug": "prefix-sum", "icon": "prefix", "description": "Cumulative sums and O(1) range queries.", "display_order": 20},
    {"name": "Mathematics", "slug": "mathematics", "icon": "math", "description": "GCD, primes, modular arithmetic, combinatorics.", "display_order": 21},
    {"name": "OOP", "slug": "oop", "icon": "oop", "description": "Classes, encapsulation, state design, and modeling.", "display_order": 22},
]

BADGES_DATA = [
    {"name": "First Blood", "description": "Solved your first coding problem.", "criteria_type": "first_problem", "criteria_value": 1, "icon": "first"},
    {"name": "7 Day Streak", "description": "Maintained a 7-day coding streak.", "criteria_type": "streak_7", "criteria_value": 7, "icon": "streak7"},
    {"name": "30 Day Streak", "description": "Maintained a 30-day coding streak.", "criteria_type": "streak_30", "criteria_value": 30, "icon": "streak30"},
    {"name": "30 Problems", "description": "Solved 30 unique coding problems.", "criteria_type": "problems_30", "criteria_value": 30, "icon": "prob30"},
    {"name": "100 Problems", "description": "Solved 100 unique coding problems.", "criteria_type": "problems_100", "criteria_value": 100, "icon": "prob100"},
    {"name": "Hard Solver", "description": "Solved 5 Hard difficulty problems.", "criteria_type": "hard_solver", "criteria_value": 5, "icon": "hard"},
]


def _p(title, slug, difficulty, score, topic_slug, description, constraints, inp_fmt, out_fmt, examples, hints, editorial, test_cases):
    return {
        "title": title,
        "slug": slug,
        "difficulty": difficulty,
        "score": score,
        "topic_slug": topic_slug,
        "description": description,
        "constraints": constraints,
        "input_format": inp_fmt,
        "output_format": out_fmt,
        "examples": json.dumps(examples),
        "hints": json.dumps(hints),
        "editorial": editorial,
        "test_cases": test_cases,
    }


PROBLEMS_DATA = [
    # --- Arrays ---
    _p(
        "Two Sum", "two-sum", "Easy", 10, "arrays",
        "Given an array of integers nums and an integer target, print the 0-based indices of the two numbers such that they add up to target. Exactly one solution exists.",
        "2 <= nums.length <= 10^4\n-10^9 <= nums[i], target <= 10^9",
        "Line 1: space-separated integers (nums)\nLine 2: integer target",
        "Two space-separated 0-based indices (i j with i < j)",
        [{"input": "2 7 11 15\n9", "output": "0 1", "explanation": "nums[0] + nums[1] = 2 + 7 = 9"}],
        ["Check every pair in O(n^2) first to verify understanding.", "Use a hash map to store seen numbers and their indices for O(n) time."],
        "Iterate through nums keeping a dictionary mapping value -> index. For each value x, check if target - x is already in the map; if so, print map[target - x] and the current index. Time: O(n), Space: O(n).",
        [
            {"input": "2 7 11 15\n9", "expected_output": "0 1", "is_sample": True},
            {"input": "3 2 4\n6", "expected_output": "1 2", "is_sample": False},
            {"input": "3 3\n6", "expected_output": "0 1", "is_sample": False},
        ],
    ),
    _p(
        "Max Subarray Sum", "max-subarray-sum", "Medium", 20, "arrays",
        "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and print its sum.",
        "1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4",
        "Line 1: space-separated integers",
        "A single integer representing the maximum subarray sum",
        [{"input": "-2 1 -3 4 -1 2 1 -5 4", "output": "6", "explanation": "[4, -1, 2, 1] has the largest sum = 6."}],
        ["Can a negative running sum ever help future elements?", "Apply Kadane's algorithm: curr = max(x, curr + x)."],
        "Kadane's Algorithm keeps curr_sum as the best subarray ending at the current index and best_sum as the global maximum. Time: O(n), Space: O(1).",
        [
            {"input": "-2 1 -3 4 -1 2 1 -5 4", "expected_output": "6", "is_sample": True},
            {"input": "1", "expected_output": "1", "is_sample": False},
            {"input": "5 4 -1 7 8", "expected_output": "23", "is_sample": False},
            {"input": "-5 -2 -9", "expected_output": "-2", "is_sample": False},
        ],
    ),
    _p(
        "Rotate Array Right", "rotate-array-right", "Medium", 20, "arrays",
        "Given an array of integers and a non-negative integer k, rotate the array to the right by k steps.",
        "1 <= nums.length <= 10^5\n0 <= k <= 10^9",
        "Line 1: space-separated integers\nLine 2: integer k",
        "Space-separated rotated integers",
        [{"input": "1 2 3 4 5\n2", "output": "4 5 1 2 3", "explanation": "Right-rotate by 2 positions."}],
        ["Compute k = k % n first.", "Reverse the whole array, then reverse the first k elements and the remaining n - k elements."],
        "Using slice rotation or three reversals achieves O(n) time and O(1) extra space.",
        [
            {"input": "1 2 3 4 5\n2", "expected_output": "4 5 1 2 3", "is_sample": True},
            {"input": "1 2 3\n4", "expected_output": "3 1 2", "is_sample": False},
            {"input": "10 20\n0", "expected_output": "10 20", "is_sample": False},
        ],
    ),
    # --- Strings ---
    _p(
        "Reverse String", "reverse-string", "Easy", 10, "strings",
        "Given a single line string, print the string reversed.",
        "1 <= len(s) <= 10^5",
        "A single line containing the string s",
        "The reversed string",
        [{"input": "hello", "output": "olleh", "explanation": "Reversing 'hello' produces 'olleh'."}],
        ["You can swap characters from both ends moving inward.", "In Python, s[::-1] reverses a string in O(n)."],
        "Iterate from the last character to the first (or use two pointers on a mutable character array). Time: O(n), Space: O(n).",
        [
            {"input": "hello", "expected_output": "olleh", "is_sample": True},
            {"input": "CodingEngineers", "expected_output": "sreenignEgnidoC", "is_sample": False},
            {"input": "racecar", "expected_output": "racecar", "is_sample": False},
        ],
    ),
    _p(
        "Valid Palindrome", "valid-palindrome", "Easy", 10, "strings",
        "Given a string s, determine if it is a palindrome after converting all uppercase letters into lowercase and removing all non-alphanumeric characters. Print YES or NO.",
        "1 <= len(s) <= 10^5",
        "A single line string s",
        "YES if palindrome, otherwise NO",
        [{"input": "A man, a plan, a canal: Panama", "output": "YES", "explanation": "Cleaned string is 'amanaplanacanalpanama'."}],
        ["Filter only alphanumeric characters and lowercase them.", "Use two pointers from left and right."],
        "Compare left and right alphanumeric characters lowercased until pointers cross. Time: O(n), Space: O(1).",
        [
            {"input": "A man, a plan, a canal: Panama", "expected_output": "YES", "is_sample": True},
            {"input": "race a car", "expected_output": "NO", "is_sample": False},
            {"input": "12321", "expected_output": "YES", "is_sample": False},
        ],
    ),
    # --- Searching ---
    _p(
        "Binary Search Index", "binary-search-index", "Easy", 10, "searching",
        "Given a sorted array of distinct integers and a target value, print the 0-based index of target if found, otherwise print -1.",
        "1 <= n <= 10^5\nArray is sorted in strictly ascending order",
        "Line 1: space-separated sorted integers\nLine 2: integer target",
        "0-based index or -1",
        [{"input": "-1 0 3 5 9 12\n9", "output": "4", "explanation": "9 is at index 4."}],
        ["Maintain low and high pointers.", "Compare nums[mid] with target and discard half the array each step."],
        "Standard binary search halves the search range each iteration. Time: O(log n), Space: O(1).",
        [
            {"input": "-1 0 3 5 9 12\n9", "expected_output": "4", "is_sample": True},
            {"input": "-1 0 3 5 9 12\n2", "expected_output": "-1", "is_sample": False},
            {"input": "7\n7", "expected_output": "0", "is_sample": False},
        ],
    ),
    _p(
        "First and Last Position", "first-and-last-position", "Medium", 20, "searching",
        "Given a sorted array of integers (may contain duplicates) and a target, print the first and last 0-based indices of target separated by a space. Print -1 -1 if not found.",
        "1 <= n <= 10^5",
        "Line 1: space-separated sorted integers\nLine 2: integer target",
        "Two integers: first_index last_index",
        [{"input": "5 7 7 8 8 10\n8", "output": "3 4", "explanation": "8 appears from index 3 to 4."}],
        ["Run two binary searches: one biased left, one biased right."],
        "Lower bound finds the first index >= target; upper bound finds the last index <= target. Time: O(log n), Space: O(1).",
        [
            {"input": "5 7 7 8 8 10\n8", "expected_output": "3 4", "is_sample": True},
            {"input": "5 7 7 8 8 10\n6", "expected_output": "-1 -1", "is_sample": False},
            {"input": "2 2 2 2\n2", "expected_output": "0 3", "is_sample": False},
        ],
    ),
    # --- Sorting ---
    _p(
        "Sort Colors", "sort-colors", "Medium", 20, "sorting",
        "Given an array containing only 0s, 1s, and 2s, sort them in non-decreasing order and print them space-separated.",
        "1 <= n <= 10^5\nnums[i] in {0, 1, 2}",
        "Line 1: space-separated integers (0, 1, or 2)",
        "Sorted space-separated integers",
        [{"input": "2 0 2 1 1 0", "output": "0 0 1 1 2 2", "explanation": "All 0s, then 1s, then 2s."}],
        ["Try counting 0s, 1s, and 2s.", "Bonus: Use the Dutch National Flag algorithm with 3 pointers for one pass."],
        "Dutch National Flag partitions the array using low, mid, and high pointers in O(n) time and O(1) space.",
        [
            {"input": "2 0 2 1 1 0", "expected_output": "0 0 1 1 2 2", "is_sample": True},
            {"input": "2 0 1", "expected_output": "0 1 2", "is_sample": False},
            {"input": "1 1 1", "expected_output": "1 1 1", "is_sample": False},
        ],
    ),
    # --- Hashing ---
    _p(
        "Valid Anagram", "valid-anagram", "Easy", 10, "hashing",
        "Given two lowercase strings s and t on separate lines, print YES if t is an anagram of s, otherwise print NO.",
        "1 <= len(s), len(t) <= 10^5",
        "Line 1: string s\nLine 2: string t",
        "YES or NO",
        [{"input": "anagram\nnagaram", "output": "YES", "explanation": "Both contain the exact same character frequencies."}],
        ["If lengths differ, they cannot be anagrams.", "Use a frequency dictionary or array of size 26."],
        "Count character occurrences in s, subtract for t, and verify all counts are zero. Time: O(n), Space: O(1).",
        [
            {"input": "anagram\nnagaram", "expected_output": "YES", "is_sample": True},
            {"input": "rat\ncar", "expected_output": "NO", "is_sample": False},
            {"input": "listen\nsilent", "expected_output": "YES", "is_sample": False},
        ],
    ),
    _p(
        "Longest Consecutive Sequence", "longest-consecutive-sequence", "Hard", 40, "hashing",
        "Given an unsorted array of integers, find the length of the longest consecutive elements sequence in O(n) time.",
        "0 <= n <= 10^5",
        "Line 1: space-separated integers",
        "Length of the longest consecutive sequence",
        [{"input": "100 4 200 1 3 2", "output": "4", "explanation": "The sequence is [1, 2, 3, 4]."}],
        ["Insert all numbers into a hash set.", "Only start counting from x if x - 1 is NOT in the set."],
        "By only expanding from sequence starts (where x - 1 is absent), every element is visited at most twice. Time: O(n), Space: O(n).",
        [
            {"input": "100 4 200 1 3 2", "expected_output": "4", "is_sample": True},
            {"input": "0 3 7 2 5 8 4 6 0 1", "expected_output": "9", "is_sample": False},
            {"input": "10 20 30", "expected_output": "1", "is_sample": False},
        ],
    ),
    # --- Linked Lists ---
    _p(
        "Reverse Linked List Values", "reverse-linked-list", "Easy", 10, "linked-lists",
        "Given the node values of a singly linked list in order, reverse the linked list and print the resulting node values space-separated.",
        "1 <= n <= 10^5",
        "Line 1: space-separated integers representing list nodes",
        "Space-separated integers after reversal",
        [{"input": "1 2 3 4 5", "output": "5 4 3 2 1", "explanation": "Reversing node links flips the order."}],
        ["Build nodes and use prev, curr, next_node pointers to reverse links in place."],
        "Iterate with prev = None and curr = head. Redirect curr.next to prev and advance both pointers. Time: O(n), Space: O(1) extra for reversal.",
        [
            {"input": "1 2 3 4 5", "expected_output": "5 4 3 2 1", "is_sample": True},
            {"input": "1 2", "expected_output": "2 1", "is_sample": False},
            {"input": "42", "expected_output": "42", "is_sample": False},
        ],
    ),
    # --- Stack ---
    _p(
        "Valid Parentheses", "valid-parentheses", "Easy", 10, "stack",
        "Given a string containing only '(', ')', '{', '}', '[' and ']', print YES if the brackets are validly matched and nested, otherwise print NO.",
        "1 <= len(s) <= 10^5",
        "Line 1: bracket string s",
        "YES or NO",
        [{"input": "()[]{}", "output": "YES", "explanation": "Every opening bracket is closed by the matching type in order."}],
        ["Push opening brackets onto a stack.", "When seeing a closing bracket, check if stack top matches."],
        "Use a stack and a closing->opening map. At the end, the stack must be empty. Time: O(n), Space: O(n).",
        [
            {"input": "()[]{}", "expected_output": "YES", "is_sample": True},
            {"input": "(]", "expected_output": "NO", "is_sample": False},
            {"input": "{[()]}", "expected_output": "YES", "is_sample": False},
            {"input": "([)]", "expected_output": "NO", "is_sample": False},
        ],
    ),
    # --- Queue ---
    _p(
        "Queue Simulation", "queue-simulation", "Easy", 10, "queue",
        "Simulate a FIFO queue with n operations:\n- PUSH x: push integer x to back\n- POP: remove front element and print it (or EMPTY if queue is empty)\n- FRONT: print front element (or EMPTY if empty).",
        "1 <= n <= 10^4",
        "Line 1: integer n\nNext n lines: operations",
        "One line per POP/FRONT operation",
        [{"input": "5\nPUSH 10\nPUSH 20\nFRONT\nPOP\nPOP", "output": "10\n10\n20", "explanation": "FIFO returns 10 first, then 20."}],
        ["Use collections.deque (Python) or LinkedList/ArrayDeque (Java) for O(1) pops from front."],
        "Deque supports O(1) append and popleft operations. Time: O(n), Space: O(n).",
        [
            {"input": "5\nPUSH 10\nPUSH 20\nFRONT\nPOP\nPOP", "expected_output": "10\n10\n20", "is_sample": True},
            {"input": "3\nPOP\nPUSH 7\nFRONT", "expected_output": "EMPTY\n7", "is_sample": False},
        ],
    ),
    # --- Recursion ---
    _p(
        "Fibonacci Number", "fibonacci-number", "Easy", 10, "recursion",
        "Given a non-negative integer n, print the n-th Fibonacci number where F(0) = 0, F(1) = 1, and F(n) = F(n-1) + F(n-2).",
        "0 <= n <= 40",
        "Line 1: integer n",
        "Single integer F(n)",
        [{"input": "6", "output": "8", "explanation": "Sequence: 0, 1, 1, 2, 3, 5, 8."}],
        ["Watch out for exponential time with naive recursion.", "Add memoization or iterate with two variables."],
        "Iterative DP computes F(n) in O(n) time and O(1) space. Memoized recursion uses O(n) time and O(n) space.",
        [
            {"input": "6", "expected_output": "8", "is_sample": True},
            {"input": "0", "expected_output": "0", "is_sample": False},
            {"input": "10", "expected_output": "55", "is_sample": False},
        ],
    ),
    # --- Backtracking ---
    _p(
        "Subsets Count and Generation", "generate-binary-strings", "Medium", 20, "backtracking",
        "Given an integer n, print all binary strings of length n that do NOT contain consecutive 1s, in lexicographical order, one per line.",
        "1 <= n <= 12",
        "Line 1: integer n",
        "All valid binary strings in sorted order, one per line",
        [{"input": "3", "output": "000\n001\n010\n100\n101", "explanation": "110, 011, 111 are excluded."}],
        ["At each position, you can always append '0'.", "You can append '1' only if the previous character is not '1'."],
        "Backtrack building strings character by character; try '0' before '1' so output is automatically lexicographically ordered.",
        [
            {"input": "3", "expected_output": "000\n001\n010\n100\n101", "is_sample": True},
            {"input": "2", "expected_output": "00\n01\n10", "is_sample": False},
            {"input": "1", "expected_output": "0\n1", "is_sample": False},
        ],
    ),
    # --- Trees ---
    _p(
        "Binary Tree Level Height", "binary-tree-height", "Easy", 10, "trees",
        "Given a binary tree encoded in level-order (space-separated integers with -1 representing null), print the maximum depth (number of nodes along the longest root-to-leaf path).",
        "1 <= number of entries <= 10^4",
        "Line 1: space-separated level-order values (-1 for null)",
        "Single integer: maximum depth",
        [{"input": "3 9 20 -1 -1 15 7", "output": "3", "explanation": "Path 3 -> 20 -> 15 has length 3."}],
        ["Reconstruct the tree with a queue, then run DFS returning 1 + max(left, right)."],
        "DFS or BFS computes the exact height in O(n) time and O(n) space.",
        [
            {"input": "3 9 20 -1 -1 15 7", "expected_output": "3", "is_sample": True},
            {"input": "1 -1 2", "expected_output": "2", "is_sample": False},
            {"input": "10", "expected_output": "1", "is_sample": False},
        ],
    ),
    # --- BST ---
    _p(
        "Validate BST Inorder", "validate-bst-inorder", "Medium", 20, "bst",
        "Given the inorder traversal of a binary tree as space-separated integers, determine if it can represent a valid strictly increasing Binary Search Tree. Print YES or NO.",
        "1 <= n <= 10^5",
        "Line 1: space-separated integers",
        "YES or NO",
        [{"input": "1 2 3 4 5", "output": "YES", "explanation": "Strictly increasing inorder traversal."}],
        ["A valid BST with distinct keys always has a strictly increasing inorder traversal."],
        "Check that arr[i] < arr[i+1] for all 0 <= i < n-1. Time: O(n), Space: O(1).",
        [
            {"input": "1 2 3 4 5", "expected_output": "YES", "is_sample": True},
            {"input": "1 3 2 4", "expected_output": "NO", "is_sample": False},
            {"input": "2 2 3", "expected_output": "NO", "is_sample": False},
        ],
    ),
    # --- Heap ---
    _p(
        "Kth Largest Element", "kth-largest-element", "Medium", 20, "heap",
        "Given an integer array nums and an integer k, print the k-th largest element in the array (1-indexed, duplicates counted).",
        "1 <= k <= nums.length <= 10^5",
        "Line 1: space-separated integers\nLine 2: integer k",
        "The k-th largest integer",
        [{"input": "3 2 1 5 6 4\n2", "output": "5", "explanation": "Sorted descending: 6, 5, 4, 3, 2, 1."}],
        ["Maintain a min-heap of size k.", "The top of the heap after scanning all elements is the k-th largest."],
        "Using a min-heap of size k runs in O(n log k) time and O(k) space.",
        [
            {"input": "3 2 1 5 6 4\n2", "expected_output": "5", "is_sample": True},
            {"input": "3 2 3 1 2 4 5 5 6\n4", "expected_output": "4", "is_sample": False},
            {"input": "10\n1", "expected_output": "10", "is_sample": False},
        ],
    ),
    # --- Graphs ---
    _p(
        "Connected Components Count", "connected-components-count", "Medium", 20, "graphs",
        "Given an undirected graph with n nodes (labeled 0 to n-1) and m edges, print the number of connected components.",
        "1 <= n <= 10^4\n0 <= m <= 10^5",
        "Line 1: n m\nNext m lines: u v (undirected edge)",
        "Single integer: number of connected components",
        [{"input": "5 3\n0 1\n1 2\n3 4", "output": "2", "explanation": "Components: {0,1,2} and {3,4}."}],
        ["Build an adjacency list and run BFS/DFS from every unvisited node."],
        "Each time you start a BFS/DFS from an unvisited node, increment the component count. Time: O(n + m), Space: O(n + m).",
        [
            {"input": "5 3\n0 1\n1 2\n3 4", "expected_output": "2", "is_sample": True},
            {"input": "4 0", "expected_output": "4", "is_sample": False},
            {"input": "3 3\n0 1\n1 2\n2 0", "expected_output": "1", "is_sample": False},
        ],
    ),
    # --- DP ---
    _p(
        "Climbing Stairs", "climbing-stairs", "Easy", 10, "dp",
        "You are climbing a staircase of n steps. Each time you can climb 1 or 2 steps. Print the number of distinct ways to reach the top.",
        "1 <= n <= 45",
        "Line 1: integer n",
        "Number of distinct ways",
        [{"input": "3", "output": "3", "explanation": "(1+1+1), (1+2), (2+1)."}],
        ["ways(n) = ways(n-1) + ways(n-2) with ways(1)=1, ways(2)=2."],
        "Bottom-up DP computes the answer in O(n) time and O(1) space.",
        [
            {"input": "3", "expected_output": "3", "is_sample": True},
            {"input": "2", "expected_output": "2", "is_sample": False},
            {"input": "5", "expected_output": "8", "is_sample": False},
        ],
    ),
    _p(
        "Coin Change Minimum", "coin-change-minimum", "Medium", 20, "dp",
        "Given coin denominations and a target amount, print the fewest number of coins needed to make up that amount. If impossible, print -1.",
        "1 <= len(coins) <= 12\n0 <= amount <= 10^4",
        "Line 1: space-separated coin values\nLine 2: integer amount",
        "Minimum coins needed, or -1",
        [{"input": "1 2 5\n11", "output": "3", "explanation": "11 = 5 + 5 + 1."}],
        ["Use a DP array dp[a] = min coins to form amount a."],
        "Initialize dp[0] = 0 and others to infinity. For each amount 1..target, transition from dp[a - c] + 1. Time: O(amount * len(coins)).",
        [
            {"input": "1 2 5\n11", "expected_output": "3", "is_sample": True},
            {"input": "2\n3", "expected_output": "-1", "is_sample": False},
            {"input": "1 5 10\n0", "expected_output": "0", "is_sample": False},
        ],
    ),
    # --- Greedy ---
    _p(
        "Merge Intervals", "merge-intervals", "Hard", 40, "greedy",
        "Given n intervals [start, end], merge all overlapping intervals and print the resulting non-overlapping intervals sorted by start, one per line as 'start end'.",
        "1 <= n <= 10^4\n0 <= start <= end <= 10^9",
        "Line 1: integer n\nNext n lines: start end",
        "Merged intervals, one per line as 'start end'",
        [{"input": "4\n1 3\n2 6\n8 10\n15 18", "output": "1 6\n8 10\n15 18", "explanation": "[1,3] and [2,6] merge into [1,6]."}],
        ["Sort intervals by their start value.", "Merge with the previous interval if current start <= previous end."],
        "Sorting takes O(n log n); a single greedy sweep merges overlapping intervals in O(n) time.",
        [
            {"input": "4\n1 3\n2 6\n8 10\n15 18", "expected_output": "1 6\n8 10\n15 18", "is_sample": True},
            {"input": "2\n1 4\n4 5", "expected_output": "1 5", "is_sample": False},
            {"input": "2\n5 7\n1 3", "expected_output": "1 3\n5 7", "is_sample": False},
        ],
    ),
    # --- Bit Manipulation ---
    _p(
        "Single Number", "single-number", "Easy", 10, "bit-manipulation",
        "Given a non-empty array of integers where every element appears twice except for one, find and print that single one.",
        "1 <= n <= 10^5",
        "Line 1: space-separated integers",
        "The single element",
        [{"input": "4 1 2 1 2", "output": "4", "explanation": "4 appears only once."}],
        ["Remember XOR properties: a ^ a = 0 and a ^ 0 = a."],
        "XOR all numbers together; pairs cancel out leaving the unique number. Time: O(n), Space: O(1).",
        [
            {"input": "4 1 2 1 2", "expected_output": "4", "is_sample": True},
            {"input": "2 2 1", "expected_output": "1", "is_sample": False},
            {"input": "99", "expected_output": "99", "is_sample": False},
        ],
    ),
    # --- Two Pointers ---
    _p(
        "Container With Most Water", "container-with-most-water", "Medium", 20, "two-pointers",
        "Given n non-negative integers representing vertical line heights, find two lines that together with the x-axis form a container holding the most water. Print the maximum area.",
        "2 <= n <= 10^5\n0 <= h[i] <= 10^4",
        "Line 1: space-separated heights",
        "Maximum water area",
        [{"input": "1 8 6 2 5 4 8 3 7", "output": "49", "explanation": "Lines at index 1 (8) and 8 (7) hold 7 * 7 = 49."}],
        ["Start pointers at both ends and always move the shorter line inward."],
        "Area is min(h[l], h[r]) * (r - l). Moving the shorter pointer is the only way to potentially increase height. Time: O(n), Space: O(1).",
        [
            {"input": "1 8 6 2 5 4 8 3 7", "expected_output": "49", "is_sample": True},
            {"input": "1 1", "expected_output": "1", "is_sample": False},
            {"input": "4 3 2 1 4", "expected_output": "16", "is_sample": False},
        ],
    ),
    # --- Sliding Window ---
    _p(
        "Max Sum Subarray of Size K", "max-sum-subarray-k", "Easy", 10, "sliding-window",
        "Given an array of integers and an integer k, print the maximum sum of any contiguous subarray of size k.",
        "1 <= k <= n <= 10^5",
        "Line 1: space-separated integers\nLine 2: integer k",
        "Maximum sum of a window of size k",
        [{"input": "2 1 5 1 3 2\n3", "output": "9", "explanation": "Subarray [5, 1, 3] has sum 9."}],
        ["Keep a running sum of the current window: add the new right element and subtract the outgoing left element."],
        "Sliding window avoids recomputing sums and solves this in O(n) time and O(1) space.",
        [
            {"input": "2 1 5 1 3 2\n3", "expected_output": "9", "is_sample": True},
            {"input": "2 3 4 1 5\n2", "expected_output": "7", "is_sample": False},
            {"input": "-1 -2 -3\n2", "expected_output": "-3", "is_sample": False},
        ],
    ),
    # --- Prefix Sum ---
    _p(
        "Range Sum Queries", "range-sum-queries", "Easy", 10, "prefix-sum",
        "Given an array of n integers and q queries (l, r) 0-indexed inclusive, print the sum of elements from index l to r for each query.",
        "1 <= n, q <= 10^5",
        "Line 1: space-separated array integers\nLine 2: integer q\nNext q lines: l r",
        "One line per query containing the sum",
        [{"input": "1 2 3 4 5\n2\n0 2\n1 3", "output": "6\n9", "explanation": "1+2+3=6 and 2+3+4=9."}],
        ["Build prefix array P where P[i+1] = P[i] + arr[i]. Answer query (l, r) as P[r+1] - P[l]."],
        "Prefix sums preprocess in O(n) and answer each query in O(1) time.",
        [
            {"input": "1 2 3 4 5\n2\n0 2\n1 3", "expected_output": "6\n9", "is_sample": True},
            {"input": "10 -5 3\n2\n0 2\n1 1", "expected_output": "8\n-5", "is_sample": False},
        ],
    ),
    # --- Mathematics ---
    _p(
        "GCD and LCM", "gcd-and-lcm", "Easy", 10, "mathematics",
        "Given two positive integers a and b, print their Greatest Common Divisor (GCD) and Least Common Multiple (LCM) separated by a space.",
        "1 <= a, b <= 10^9",
        "Line 1: two space-separated integers a b",
        "gcd lcm",
        [{"input": "12 18", "output": "6 36", "explanation": "GCD(12,18)=6, LCM(12,18)=36."}],
        ["Use Euclid's algorithm for GCD.", "LCM(a, b) = (a // GCD(a, b)) * b."],
        "Euclid's algorithm computes GCD in O(log(min(a, b))) time. Divide before multiplying to avoid overflow in statically typed languages.",
        [
            {"input": "12 18", "expected_output": "6 36", "is_sample": True},
            {"input": "7 5", "expected_output": "1 35", "is_sample": False},
            {"input": "10 10", "expected_output": "10 10", "is_sample": False},
        ],
    ),
    # --- OOP ---
    _p(
        "Bank Account Class Simulation", "bank-account-oop", "Easy", 10, "oop",
        "Design a BankAccount class supporting:\n- DEPOSIT x: add x to balance\n- WITHDRAW x: subtract x if balance >= x, else print INSUFFICIENT\n- BALANCE: print current balance.\nInitial balance is 0.",
        "1 <= n <= 10^4\n1 <= x <= 10^6",
        "Line 1: integer n\nNext n lines: commands",
        "Output lines for BALANCE and failed WITHDRAW commands",
        [{"input": "5\nDEPOSIT 100\nWITHDRAW 40\nBALANCE\nWITHDRAW 80\nBALANCE", "output": "60\nINSUFFICIENT\n60", "explanation": "Encapsulate balance inside a class."}],
        ["Create a class with a private/internal balance field and deposit, withdraw, get_balance methods."],
        "Model state transitions via class methods to enforce the non-negative balance invariant cleanly.",
        [
            {"input": "5\nDEPOSIT 100\nWITHDRAW 40\nBALANCE\nWITHDRAW 80\nBALANCE", "expected_output": "60\nINSUFFICIENT\n60", "is_sample": True},
            {"input": "2\nWITHDRAW 10\nBALANCE", "expected_output": "INSUFFICIENT\n0", "is_sample": False},
        ],
    ),
]


def seed_database(db: Session):
    # 1. Topics (add any missing topics without disturbing existing IDs)
    existing_topic_slugs = {t.slug for t in db.query(Topic).all()}
    for t in TOPICS_DATA:
        if t["slug"] not in existing_topic_slugs:
            db.add(Topic(**t))
    db.commit()

    # 2. Scoring Config
    if db.query(ScoringConfig).count() == 0:
        for s in [
            {"difficulty": "Easy", "points": 10},
            {"difficulty": "Medium", "points": 20},
            {"difficulty": "Hard", "points": 40},
        ]:
            db.add(ScoringConfig(**s))
        db.commit()

    # 3. Badges (add missing or populate empty descriptions)
    existing_badges = {b.name: b for b in db.query(Badge).all()}
    for b in BADGES_DATA:
        if b["name"] not in existing_badges:
            db.add(Badge(**b))
        else:
            eb = existing_badges[b["name"]]
            if not eb.description:
                eb.description = b["description"]
            if eb.criteria_type == "hard_solver" and eb.criteria_value != b["criteria_value"]:
                eb.criteria_value = b["criteria_value"]
    db.commit()

    # 4. Admin User
    if db.query(User).filter(User.username == 'admin').first() is None:
        db.add(User(
            username='admin',
            email='admin@codingengineers.com',
            password_hash=hash_password('admin123'),
            role='admin',
            bio='Platform administrator',
        ))
        db.commit()

    # 5. Problems & Test Cases (idempotent per slug, also fixes bad typo in reverse-string)
    topic_map = {t.slug: t for t in db.query(Topic).all()}
    for p_data in PROBLEMS_DATA:
        existing = db.query(Problem).filter(Problem.slug == p_data["slug"]).first()
        if existing:
            # Fix known typo in earlier seeded reverse-string hidden test case
            if p_data["slug"] == "reverse-string":
                bad_tc = (
                    db.query(TestCase)
                    .filter(TestCase.problem_id == existing.id, TestCase.input == "CodingEngineers")
                    .first()
                )
                if bad_tc and bad_tc.expected_output == "sreenignEGnidoC":
                    bad_tc.expected_output = "sreenignEgnidoC"
                    db.commit()
            continue

        tcs_data = p_data["test_cases"]
        topic = topic_map.get(p_data["topic_slug"])
        p = Problem(
            title=p_data["title"],
            slug=p_data["slug"],
            difficulty=p_data["difficulty"],
            score=p_data["score"],
            description=p_data["description"],
            topic_id=topic.id if topic else None,
            constraints=p_data["constraints"],
            input_format=p_data["input_format"],
            output_format=p_data["output_format"],
            examples=p_data["examples"],
            hints=p_data["hints"],
            editorial=p_data["editorial"],
        )
        db.add(p)
        db.commit()
        db.refresh(p)

        for idx, tc in enumerate(tcs_data):
            db.add(TestCase(problem_id=p.id, display_order=idx, **tc))
        db.commit()
