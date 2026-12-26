export interface DetailedExplanation {
  whatIsIt: string;
  howToThink: string[];
  algorithmSteps: string[];
  pseudocode: string;
  dryRun: string;
  solutions: {
    python: string;
    java: string;
    cpp: string;
  };
  edgeCases: string[];
  complexity: {
    time: string;
    timeReason: string;
    space: string;
    spaceReason: string;
  };
  alternatives: {
    name: string;
    idea: string;
    time: string;
    space: string;
  }[];
}

export const PROBLEM_EXPLANATIONS: Record<string, DetailedExplanation> = {
  'two-sum': {
    whatIsIt:
      'You are given a list of integers and a single target number. Find the positions (0-based indices) of the two distinct numbers in the list whose sum equals the target.',
    howToThink: [
      'Start with the simplest question: for any number x, what other number do we need? We need complement = target - x.',
      'Checking every pair with two loops works, but takes O(n²) time.',
      'To avoid scanning the list again for every element, store numbers we have already seen in a Hash Map (value → index).',
    ],
    algorithmSteps: [
      'Create an empty hash map `seen`.',
      'Loop over each index `i` and value `num` in `nums`.',
      'Calculate `comp = target - num`.',
      'If `comp` is already in `seen`, print `seen[comp]` and `i` and stop.',
      'Otherwise store `seen[num] = i`.',
    ],
    pseudocode: `seen = empty map\nfor i from 0 to n - 1:\n    comp = target - nums[i]\n    if comp in seen:\n        print seen[comp], i\n        return\n    seen[nums[i]] = i`,
    dryRun:
      'nums = [2, 7, 11, 15], target = 9\n• i=0, num=2 → comp=7. Not in seen. seen = {2: 0}\n• i=1, num=7 → comp=2. Found in seen at index 0! Output: "0 1".',
    solutions: {
      python: `import sys

data = sys.stdin.read().split()
nums = list(map(int, data[:-1]))
target = int(data[-1])

seen = {}
for i, num in enumerate(nums):
    comp = target - num
    if comp in seen:
        print(f"{seen[comp]} {i}")
        break
    seen[num] = i`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> nums = new ArrayList<>();
        while (sc.hasNextInt()) nums.add(sc.nextInt());
        int target = nums.remove(nums.size() - 1);

        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.size(); i++) {
            int comp = target - nums.get(i);
            if (seen.containsKey(comp)) {
                System.out.println(seen.get(comp) + " " + i);
                return;
            }
            seen.put(nums.get(i), i);
        }
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    vector<int> nums;
    int x;
    while (cin >> x) nums.push_back(x);
    int target = nums.back();
    nums.pop_back();

    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int comp = target - nums[i];
        if (seen.count(comp)) {
            cout << seen[comp] << " " << i << "\\n";
            return 0;
        }
        seen[nums[i]] = i;
    }
}`,
    },
    edgeCases: [
      'Duplicate values forming target, e.g. [3, 3], target = 6 → check complement BEFORE inserting.',
      'Negative numbers or zeros in the array.',
    ],
    complexity: {
      time: 'O(n)',
      timeReason: 'We scan the array once and hash map lookups/insertions take O(1) average time.',
      space: 'O(n)',
      spaceReason: 'In the worst case we store almost all elements inside the hash map.',
    },
    alternatives: [
      { name: 'Brute Force (Two Loops)', idea: 'Check every pair (i, j) with i < j.', time: 'O(n²)', space: 'O(1)' },
      { name: 'Sorting + Two Pointers', idea: 'Store (value, original_index), sort, converge from both ends.', time: 'O(n log n)', space: 'O(n)' },
      { name: 'Hash Map (Optimal)', idea: 'Look up target - x in one pass.', time: 'O(n)', space: 'O(n)' },
    ],
  },
  'max-subarray-sum': {
    whatIsIt:
      'Find the largest possible sum of any non-empty contiguous slice (subarray) inside the given integer array.',
    howToThink: [
      'As you walk left to right, ask: is it better to extend the previous subarray with the current number, or drop the past and start fresh here?',
      'If the previous running sum is negative, adding it only makes the new sum smaller.',
      'This insight is called Kadane’s Algorithm.',
    ],
    algorithmSteps: [
      'Initialize `curr = nums[0]` and `best = nums[0]`.',
      'For each remaining element `x` in `nums[1:]`:',
      'Update `curr = max(x, curr + x)`.',
      'Update `best = max(best, curr)`.',
      'Print `best`.',
    ],
    pseudocode: `curr = nums[0]\nbest = nums[0]\nfor x in nums[1:]:\n    curr = max(x, curr + x)\n    best = max(best, curr)\nprint best`,
    dryRun:
      'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\n• Start: curr=-2, best=-2\n• x=1 → curr=1, best=1\n• x=-3 → curr=-2, best=1\n• x=4 → curr=4, best=4\n• x=-1 → curr=3, best=4\n• x=2 → curr=5, best=5\n• x=1 → curr=6, best=6\n• Final answer: 6.',
    solutions: {
      python: `import sys

nums = list(map(int, sys.stdin.read().split()))
curr = best = nums[0]
for x in nums[1:]:
    curr = max(x, curr + x)
    best = max(best, curr)
print(best)`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> nums = new ArrayList<>();
        while (sc.hasNextInt()) nums.add(sc.nextInt());
        int curr = nums.get(0), best = nums.get(0);
        for (int i = 1; i < nums.size(); i++) {
            int x = nums.get(i);
            curr = Math.max(x, curr + x);
            best = Math.max(best, curr);
        }
        System.out.println(best);
    }
}`,
      cpp: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int x;
    if (!(cin >> x)) return 0;
    int curr = x, best = x;
    while (cin >> x) {
        curr = max(x, curr + x);
        best = max(best, curr);
    }
    cout << best << "\\n";
}`,
    },
    edgeCases: [
      'All negative numbers (e.g. [-5, -2, -9]) → must return -2, NOT 0.',
      'Single element array.',
    ],
    complexity: {
      time: 'O(n)',
      timeReason: 'Single pass through all n numbers.',
      space: 'O(1)',
      spaceReason: 'Only two integer variables (`curr` and `best`) are tracked.',
    },
    alternatives: [
      { name: 'Brute Force', idea: 'Try every start/end subarray and sum it.', time: 'O(n²)', space: 'O(1)' },
      { name: "Kadane's Algorithm (Optimal)", idea: 'Reset running sum when negative.', time: 'O(n)', space: 'O(1)' },
    ],
  },
  'reverse-string': {
    whatIsIt: 'Read a single string from input and output its characters in reverse order.',
    howToThink: [
      'The last character becomes the first, second-last becomes second, and so on.',
      'You can either walk backward from the end or swap characters using two pointers.',
    ],
    algorithmSteps: [
      'Read input string `s` and strip the trailing newline.',
      'Reverse the character order.',
      'Print the reversed string.',
    ],
    pseudocode: `s = read_line().strip()\nleft = 0, right = len(s) - 1\nwhile left < right:\n    swap s[left], s[right]\n    left++, right--\nprint s`,
    dryRun: 's = "hello"\n• swap h & o → "oellh"\n• swap e & l → "olleh"\n• Output: "olleh".',
    solutions: {
      python: `import sys
s = sys.stdin.read().strip()
print(s[::-1])`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        System.out.println(new StringBuilder(s).reverse().toString());
    }
}`,
      cpp: `#include <iostream>
#include <algorithm>
#include <string>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    reverse(s.begin(), s.end());
    cout << s << "\\n";
}`,
    },
    edgeCases: [
      'Palindrome string (e.g. "racecar") stays identical.',
      'Mixed uppercase/lowercase characters must preserve exact case.',
      'Single-character string.',
    ],
    complexity: {
      time: 'O(n)',
      timeReason: 'Every character is touched once.',
      space: 'O(n)',
      spaceReason: 'Strings are immutable in Python/Java so a reversed copy is allocated.',
    },
    alternatives: [
      { name: 'Two-Pointer Swap', idea: 'Swap characters in a mutable char array from both ends.', time: 'O(n)', space: 'O(n) / O(1) in-place' },
      { name: 'Built-in Reverse / Slice', idea: 'Use `s[::-1]` (Python) or `StringBuilder.reverse()` (Java).', time: 'O(n)', space: 'O(n)' },
    ],
  },
  'valid-parentheses': {
    whatIsIt: 'Determine whether a string of brackets (), {}, [] is properly opened and closed in valid nested order.',
    howToThink: [
      'The most recently opened bracket must always be the first one closed — that is Last-In, First-Out (Stack!).',
      'Whenever you see an opening bracket, push it. When you see a closing bracket, pop and verify it matches.',
    ],
    algorithmSteps: [
      'Create an empty stack and a mapping of closing → opening brackets.',
      'Iterate over each character `ch` in `s`.',
      'If `ch` is an opening bracket, push it onto the stack.',
      'If `ch` is a closing bracket, check stack is non-empty and top matches.',
      'At the end, return YES iff the stack is empty.',
    ],
    pseudocode: `stack = []\npairs = {')':'(', ']':'[', '}':'{'}\nfor ch in s:\n    if ch in pairs:\n        if stack empty or stack.pop() != pairs[ch]: print "NO"; return\n    else: stack.push(ch)\nprint "YES" if stack empty else "NO"`,
    dryRun: 's = "{[()]}"\n• Push {, [, (\n• See ) → pops ( ✓\n• See ] → pops [ ✓\n• See } → pops { ✓\n• Stack empty → YES.',
    solutions: {
      python: `s = input().strip()
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for ch in s:
    if ch in pairs:
        if not stack or stack.pop() != pairs[ch]:
            ok = False
            break
    else:
        stack.append(ch)
print("YES" if ok and not stack else "NO")`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        Deque<Character> st = new ArrayDeque<>();
        Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
        for (char c : s.toCharArray()) {
            if (pairs.containsKey(c)) {
                if (st.isEmpty() || st.pop() != pairs.get(c)) {
                    System.out.println("NO");
                    return;
                }
            } else {
                st.push(c);
            }
        }
        System.out.println(st.isEmpty() ? "YES" : "NO");
    }
}`,
      cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) { cout << "NO\\n"; return 0; }
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) {
                cout << "NO\\n"; return 0;
            }
        }
    }
    cout << (st.empty() ? "YES" : "NO") << "\\n";
}`,
    },
    edgeCases: ['Closing bracket at the start like ")("', 'Unclosed opening brackets like "((("', 'Crossed nesting like "([)]"'],
    complexity: {
      time: 'O(n)',
      timeReason: 'Each character is pushed and popped at most once.',
      space: 'O(n)',
      spaceReason: 'Worst case all characters are opening brackets stored in the stack.',
    },
    alternatives: [
      { name: 'Stack (Optimal)', idea: 'Push opens, match closes in LIFO order.', time: 'O(n)', space: 'O(n)' },
    ],
  },
  'merge-intervals': {
    whatIsIt: 'Given n intervals [start, end], combine any intervals that overlap and print the merged non-overlapping intervals sorted by start.',
    howToThink: [
      'Checking overlaps in unsorted order is messy. Sorting by start time guarantees potential overlaps are always adjacent!',
      'Once sorted, compare the current interval start with the last merged interval end.',
    ],
    algorithmSteps: [
      'Read n intervals and sort them by start value.',
      'Keep a `merged` list starting with empty.',
      'For each interval `(s, e)`: if `merged` is empty or `s > merged[-1][1]`, append `[s, e]`.',
      'Otherwise merge by setting `merged[-1][1] = max(merged[-1][1], e)`.',
    ],
    pseudocode: `sort intervals by start\nmerged = []\nfor (s, e) in intervals:\n    if merged empty or s > merged.last.end:\n        merged.append([s, e])\n    else:\n        merged.last.end = max(merged.last.end, e)`,
    dryRun: '[[1,3],[2,6],[8,10],[15,18]]\n• Add [1,3]\n• [2,6]: 2 <= 3 → merge to [1,6]\n• [8,10]: 8 > 6 → add [8,10]\n• [15,18]: 15 > 10 → add [15,18].',
    solutions: {
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n = data[0]
intervals = sorted((data[1 + 2 * i], data[2 + 2 * i]) for i in range(n))

merged = []
for s, e in intervals:
    if not merged or s > merged[-1][1]:
        merged.append([s, e])
    else:
        merged[-1][1] = max(merged[-1][1], e)

for s, e in merged:
    print(s, e)`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] iv = new int[n][2];
        for (int i = 0; i < n; i++) {
            iv[i][0] = sc.nextInt();
            iv[i][1] = sc.nextInt();
        }
        Arrays.sort(iv, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        List<int[]> merged = new ArrayList<>();
        for (int[] cur : iv) {
            if (merged.isEmpty() || cur[0] > merged.get(merged.size() - 1)[1]) {
                merged.add(new int[]{cur[0], cur[1]});
            } else {
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], cur[1]);
            }
        }
        for (int[] m : merged) System.out.println(m[0] + " " + m[1]);
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<pair<int,int>> iv(n);
    for (int i = 0; i < n; i++) cin >> iv[i].first >> iv[i].second;
    sort(iv.begin(), iv.end());
    vector<pair<int,int>> m;
    for (auto [s, e] : iv) {
        if (m.empty() || s > m.back().second) m.push_back({s, e});
        else m.back().second = max(m.back().second, e);
    }
    for (auto [s, e] : m) cout << s << " " << e << "\\n";
}`,
    },
    edgeCases: [
      'Touching intervals like [1, 4] and [4, 5] must merge into [1, 5].',
      'One interval completely inside another like [1, 10] and [2, 5] → keep end = 10 using max().',
      'Unsorted input order.',
    ],
    complexity: {
      time: 'O(n log n)',
      timeReason: 'Sorting the intervals dominates the O(n) single merge pass.',
      space: 'O(n)',
      spaceReason: 'To store the output merged intervals list.',
    },
    alternatives: [
      { name: 'Sort + Sweep (Optimal)', idea: 'Sort by start time and merge greedily.', time: 'O(n log n)', space: 'O(n)' },
    ],
  },
};

export function buildExplanationForProblem(problem: {
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  topic_name?: string;
  constraints?: string;
  input_format?: string;
  output_format?: string;
  hints?: string;
  editorial?: string;
}): DetailedExplanation {
  if (PROBLEM_EXPLANATIONS[problem.slug]) {
    return PROBLEM_EXPLANATIONS[problem.slug];
  }

  let hintList: string[] = [];
  if (problem.hints) {
    try {
      const parsed = JSON.parse(problem.hints);
      if (Array.isArray(parsed)) hintList = parsed.map(String);
    } catch {
      hintList = [problem.hints];
    }
  }

  return {
    whatIsIt: problem.description,
    howToThink: [
      `Identify the core pattern: this problem belongs to **${problem.topic_name || 'Algorithms'}** (${problem.difficulty}).`,
      `Verify the input format (${problem.input_format || 'STDIN'}) and exact output format (${problem.output_format || 'STDOUT'}).`,
      ...hintList,
    ],
    algorithmSteps: [
      'Parse input cleanly from STDIN matching the input format.',
      problem.editorial || 'Apply the core algorithm described in the hints to transform the input into the required result.',
      'Print the exact output format with no extra debug text.',
    ],
    pseudocode: `read input from STDIN\napply ${problem.topic_name || 'core'} algorithm\nprint result to STDOUT`,
    dryRun:
      'Trace the sample test case shown in the Problem tab line by line, writing down every variable value at each step before submitting.',
    solutions: {
      python: `# Approach for ${problem.title}\n# Read input from STDIN, apply the algorithm below:\n# ${problem.editorial || 'See editorial notes in the problem description.'}\nimport sys\ndata = sys.stdin.read().strip()\n# TODO: implement solution logic using the editorial approach`,
      java: `// Approach for ${problem.title}\n// ${problem.editorial || 'See editorial notes in the problem description.'}\nimport java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Implement solution logic following the editorial steps\n    }\n}`,
      cpp: `// Approach for ${problem.title}\n// ${problem.editorial || 'See editorial notes in the problem description.'}\n#include <iostream>\nusing namespace std;\nint main() {\n    // Implement solution logic following the editorial steps\n    return 0;\n}`,
    },
    edgeCases: [
      'Minimum/empty input allowed by the constraints.',
      'Maximum constraint values (check time complexity and integer overflow in Java/C++).',
      'Duplicate, zero, or negative values where applicable.',
    ],
    complexity: {
      time: 'Depends on approach',
      timeReason: problem.editorial || 'Review loops and data structure operations against input size constraints.',
      space: 'Depends on auxiliary structures',
      spaceReason: 'Account for extra arrays, maps, or recursion stack depth.',
    },
    alternatives: [
      { name: 'Brute Force', idea: 'Start with a direct simulation of the problem statement to verify understanding.', time: 'Higher', space: 'O(1) - O(n)' },
      { name: 'Optimized Approach', idea: problem.editorial || `Use ${problem.topic_name || 'an appropriate data structure'} to optimize repeated work.`, time: 'Lower', space: 'O(n) / O(1)' },
    ],
  };
}
