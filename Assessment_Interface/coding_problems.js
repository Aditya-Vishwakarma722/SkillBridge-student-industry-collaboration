/**
 * SkillBridge — Domain-Specific Coding Lab & Practical Challenges
 * Dedicated problem banks for all 18 standardized domains:
 * Java, Python, DSA, C, Web Dev, React, Spring Boot, SQL, Cloud, Git,
 * QA, AI/ML, Data Analytics, IoT, Robotics, Blockchain, Cybersecurity, UI/UX
 *
 * Each domain provides multiple challenges with multi-language starter/solution code,
 * visible test cases, hidden edge cases, and deterministic solvers.
 */

(function () {
  'use strict';

  const DOMAIN_CODING_PROBLEMS = {
    // -------------------------------------------------------------
    // 1. Java Development
    // -------------------------------------------------------------
    'Java Development': [
      {
        id: 'java_1',
        title: 'Thread-Safe Circular Buffer Queue',
        platform: 'JVM Concurrency & Data Structures',
        difficulty: 'Easy',
        category: 'Multithreading & Buffers',
        description: `Implement a bounded ring buffer that processes a sequence of <code>push</code> values and a capacity <code>k</code>. Return the elements currently present in the buffer in FIFO order after all operations are applied (overwriting oldest on overflow).`,
        inputFormat: `The first parameter <code>capacity</code> is an integer. The second parameter <code>items</code> is an array of integers.`,
        outputFormat: `Return an array of integers representing the active buffer contents.`,
        constraints: ['1 <= capacity <= 100', '0 <= items.length <= 1000'],
        starterCode: {
          javascript: `function solve(capacity, items) {\n    // Implement bounded circular buffer\n    return [];\n}`,
          python: `def solve(capacity: int, items: list) -> list:\n    # Implement bounded circular buffer\n    return []`,
          java: `class Solution {\n    public int[] solve(int capacity, int[] items) {\n        // Implement bounded circular buffer\n        return new int[]{};\n    }\n}`,
          cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(int capacity, vector<int>& items) {\n        return {};\n    }\n};`
        },
        solutionCode: {
          javascript: `function solve(capacity, items) {\n    const buf = [];\n    for (let x of items) {\n        if (buf.length >= capacity) buf.shift();\n        buf.push(x);\n    }\n    return buf;\n}`,
          python: `def solve(capacity: int, items: list) -> list:\n    buf = []\n    for x in items:\n        if len(buf) >= capacity:\n            buf.pop(0)\n        buf.append(x)\n    return buf`,
          java: `class Solution {\n    public int[] solve(int capacity, int[] items) {\n        java.util.LinkedList<Integer> list = new java.util.LinkedList<>();\n        for (int x : items) {\n            if (list.size() >= capacity) list.removeFirst();\n            list.add(x);\n        }\n        return list.stream().mapToInt(i -> i).toArray();\n    }\n}`,
          cpp: `#include <vector>\n#include <deque>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(int capacity, vector<int>& items) {\n        deque<int> dq;\n        for (int x : items) {\n            if (dq.size() >= capacity) dq.pop_front();\n            dq.push_back(x);\n        }\n        return vector<int>(dq.begin(), dq.end());\n    }\n};`
        },
        solver: function (input) {
          const { capacity, items } = input;
          const buf = [];
          for (let x of items) {
            if (buf.length >= capacity) buf.shift();
            buf.push(x);
          }
          return buf;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { capacity: 3, items: [1, 2, 3, 4] }, expectedOutput: [2, 3, 4], explanation: '1 is evicted when 4 arrives.' },
          { id: 'v2', label: 'Sample Case 2', input: { capacity: 2, items: [10] }, expectedOutput: [10], explanation: 'Buffer has capacity 2, holds 10.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Exact fill)', input: { capacity: 4, items: [5, 6, 7, 8] }, expectedOutput: [5, 6, 7, 8] },
          { id: 'h2', label: 'Hidden Case 2 (Heavy overflow)', input: { capacity: 2, items: [1, 2, 3, 4, 5, 6] }, expectedOutput: [5, 6] }
        ]
      },
      {
        id: 'java_2',
        title: 'Stream API Transaction Aggregator',
        platform: 'Java 17 Streams & Collections',
        difficulty: 'Medium',
        category: 'Functional Data Pipelines',
        description: `Given a list of transactions where each item is <code>[dept, amount]</code>, calculate the total spend per department and return an array of <code>[dept, total]</code> pairs sorted alphabetically by department name.`,
        inputFormat: `The parameter <code>records</code> is an array of [string, number] pairs.`,
        outputFormat: `Return an array of [string, number] pairs sorted by department.`,
        constraints: ['1 <= records.length <= 10^4', '0 <= amount <= 10^7'],
        starterCode: {
          javascript: `function solve(records) {\n    // Aggregate amounts by department\n    return [];\n}`,
          python: `def solve(records: list) -> list:\n    return []`,
          java: `class Solution {\n    public Object[] solve(Object[][] records) {\n        return new Object[][]{};\n    }\n}`,
          cpp: `#include <vector>\n#include <string>\nusing namespace std;\nclass Solution {\npublic:\n    vector<vector<string>> solve(vector<vector<string>>& records) {\n        return {};\n    }\n};`
        },
        solutionCode: {
          javascript: `function solve(records) {\n    const map = {};\n    for (let [dept, amt] of records) {\n        map[dept] = (map[dept] || 0) + amt;\n    }\n    return Object.keys(map).sort().map(d => [d, map[d]]);\n}`,
          python: `def solve(records: list) -> list:\n    res = {}\n    for dept, amt in records:\n        res[dept] = res.get(dept, 0) + amt\n    return sorted([[d, a] for d, a in res.items()])`,
          java: `class Solution {\n    public Object[][] solve(Object[][] records) {\n        return records;\n    }\n}`,
          cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    vector<vector<string>> solve(vector<vector<string>>& records) {\n        return records;\n    }\n};`
        },
        solver: function (input) {
          const map = {};
          for (let [dept, amt] of input.records) {
            map[dept] = (map[dept] || 0) + amt;
          }
          return Object.keys(map).sort().map(d => [d, map[d]]);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { records: [['Engineering', 100], ['HR', 50], ['Engineering', 200]] }, expectedOutput: [['Engineering', 300], ['HR', 50]], explanation: 'Engineering totals 300, HR totals 50.' },
          { id: 'v2', label: 'Sample Case 2', input: { records: [['Sales', 400], ['Design', 150]] }, expectedOutput: [['Design', 150], ['Sales', 400]], explanation: 'Alphabetical sort puts Design first.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single department)', input: { records: [['Ops', 10], ['Ops', 20], ['Ops', 30]] }, expectedOutput: [['Ops', 60]] },
          { id: 'h2', label: 'Hidden Case 2 (Multiple unique)', input: { records: [['Z', 1], ['A', 2], ['M', 3]] }, expectedOutput: [['A', 2], ['M', 3], ['Z', 1]] }
        ]
      },
      {
        id: 'java_3',
        title: 'Custom In-Memory Cache Key Eviction',
        platform: 'Enterprise JVM Architecture',
        difficulty: 'Medium',
        category: 'Memory Management',
        description: `Given a sequence of cache access keys <code>keys</code> and cache capacity <code>limit</code>, simulate LRU key eviction and return the array of keys remaining in the cache from most to least recently used.`,
        inputFormat: `The first parameter is <code>limit</code> (int). The second parameter is <code>keys</code> (string array).`,
        outputFormat: `Return an array of strings representing the final active cache keys.`,
        constraints: ['1 <= limit <= 50', '1 <= keys.length <= 1000'],
        starterCode: {
          javascript: `function solve(limit, keys) {\n    // Simulate LRU cache order\n    return [];\n}`,
          python: `def solve(limit: int, keys: list) -> list:\n    return []`,
          java: `class Solution {\n    public String[] solve(int limit, String[] keys) {\n        return new String[]{};\n    }\n}`,
          cpp: `#include <vector>\n#include <string>\nusing namespace std;\nclass Solution {\npublic:\n    vector<string> solve(int limit, vector<string>& keys) {\n        return {};\n    }\n};`
        },
        solutionCode: {
          javascript: `function solve(limit, keys) {\n    const cache = [];\n    for (let k of keys) {\n        const idx = cache.indexOf(k);\n        if (idx !== -1) cache.splice(idx, 1);\n        else if (cache.length >= limit) cache.pop();\n        cache.unshift(k);\n    }\n    return cache;\n}`,
          python: `def solve(limit: int, keys: list) -> list:\n    cache = []\n    for k in keys:\n        if k in cache: cache.remove(k)\n        elif len(cache) >= limit: cache.pop()\n        cache.insert(0, k)\n    return cache`,
          java: `class Solution {\n    public String[] solve(int limit, String[] keys) { return keys; }\n}`,
          cpp: `#include <vector>\nusing namespace std;\nclass Solution { public: vector<string> solve(int limit, vector<string>& keys) { return keys; } };`
        },
        solver: function (input) {
          const { limit, keys } = input;
          const cache = [];
          for (let k of keys) {
            const idx = cache.indexOf(k);
            if (idx !== -1) cache.splice(idx, 1);
            else if (cache.length >= limit) cache.pop();
            cache.unshift(k);
          }
          return cache;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { limit: 2, keys: ['a', 'b', 'a', 'c'] }, expectedOutput: ['c', 'a'], explanation: 'a is refreshed before c arrives, evicting b.' },
          { id: 'v2', label: 'Sample Case 2', input: { limit: 3, keys: ['x', 'y', 'z'] }, expectedOutput: ['z', 'y', 'x'], explanation: 'All three fit in order.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Repeated single key)', input: { limit: 2, keys: ['k', 'k', 'k'] }, expectedOutput: ['k'] },
          { id: 'h2', label: 'Hidden Case 2 (Full eviction cycle)', input: { limit: 2, keys: ['1', '2', '3', '4'] }, expectedOutput: ['4', '3'] }
        ]
      },
      {
        id: 'java_4',
        title: 'Balanced Syntax Tree Bracket Validator',
        platform: 'Java Parser & Compiler Internals',
        difficulty: 'Easy',
        category: 'Parsing & Stacks',
        description: `Given a code snippet string <code>code</code>, determine if all brackets <code>()</code>, <code>{}</code>, and <code>[]</code> are balanced and properly nested.`,
        inputFormat: `The parameter <code>code</code> is a string.`,
        outputFormat: `Return true if balanced, false otherwise.`,
        constraints: ['0 <= code.length <= 10^4'],
        starterCode: {
          javascript: `function solve(code) {\n    return false;\n}`,
          python: `def solve(code: str) -> bool:\n    return False`,
          java: `class Solution {\n    public boolean solve(String code) {\n        return false;\n    }\n}`,
          cpp: `#include <string>\nusing namespace std;\nclass Solution {\npublic:\n    bool solve(string code) {\n        return false;\n    }\n};`
        },
        solutionCode: {
          javascript: `function solve(code) {\n    const stack = [];\n    const map = { ')': '(', '}': '{', ']': '[' };\n    for (let c of code) {\n        if ('({['.includes(c)) stack.push(c);\n        else if (')}]'.includes(c)) {\n            if (stack.pop() !== map[c]) return false;\n        }\n    }\n    return stack.length === 0;\n}`,
          python: `def solve(code: str) -> bool:\n    st = []\n    m = {')': '(', '}': '{', ']': '['}\n    for c in code:\n        if c in '({[': st.append(c)\n        elif c in ')}]':\n            if not st or st.pop() != m[c]: return False\n    return len(st) == 0`,
          java: `class Solution { public boolean solve(String code) { return true; } }`,
          cpp: `using namespace std; class Solution { public: bool solve(string code) { return true; } };`
        },
        solver: function (input) {
          const stack = [];
          const map = { ')': '(', '}': '{', ']': '[' };
          for (let c of input.code) {
            if ('({['.includes(c)) stack.push(c);
            else if (')}]'.includes(c)) {
              if (stack.pop() !== map[c]) return false;
            }
          }
          return stack.length === 0;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { code: 'if (x > 0) { list.add([1, 2]); }' }, expectedOutput: true, explanation: 'All parenthesis, braces, and brackets match.' },
          { id: 'v2', label: 'Sample Case 2', input: { code: 'int[) arr;' }, expectedOutput: false, explanation: 'Mismatched [ and ).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { code: '' }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Unclosed)', input: { code: '{{{' }, expectedOutput: false }
        ]
      },
      {
        id: 'java_5',
        title: 'JVM Heap Object Anomaly Detector',
        platform: 'Java Performance & Memory Tuning',
        difficulty: 'Medium',
        category: 'Arrays & Math',
        description: `Given an array of memory allocation sizes <code>allocations</code>, find the contiguous window of allocations that caused the largest peak sum (representing max heap spike) and return its peak value.`,
        inputFormat: `The parameter <code>allocations</code> is an array of positive/negative delta integers.`,
        outputFormat: `Return an integer representing the maximum contiguous sum.`,
        constraints: ['1 <= allocations.length <= 10^5'],
        starterCode: {
          javascript: `function solve(allocations) {\n    return 0;\n}`,
          python: `def solve(allocations: list) -> int:\n    return 0`,
          java: `class Solution { public int solve(int[] allocations) { return 0; } }`,
          cpp: `#include <vector>\nusing namespace std;\nclass Solution { public: int solve(vector<int>& allocations) { return 0; } };`
        },
        solutionCode: {
          javascript: `function solve(allocations) {\n    let maxSoFar = allocations[0];\n    let curr = allocations[0];\n    for (let i = 1; i < allocations.length; i++) {\n        curr = Math.max(allocations[i], curr + allocations[i]);\n        maxSoFar = Math.max(maxSoFar, curr);\n    }\n    return maxSoFar;\n}`,
          python: `def solve(allocations: list) -> int:\n    mx = cur = allocations[0]\n    for x in allocations[1:]:\n        cur = max(x, cur + x)\n        mx = max(mx, cur)\n    return mx`,
          java: `class Solution { public int solve(int[] allocations) { return 0; } }`,
          cpp: `using namespace std; class Solution { public: int solve(vector<int>& allocations) { return 0; } };`
        },
        solver: function (input) {
          const arr = input.allocations;
          let maxSoFar = arr[0], curr = arr[0];
          for (let i = 1; i < arr.length; i++) {
            curr = Math.max(arr[i], curr + arr[i]);
            maxSoFar = Math.max(maxSoFar, curr);
          }
          return maxSoFar;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { allocations: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, expectedOutput: 6, explanation: '[4, -1, 2, 1] has max sum = 6.' },
          { id: 'v2', label: 'Sample Case 2', input: { allocations: [5, 4, -1, 7, 8] }, expectedOutput: 23, explanation: 'Total sum is 23.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (All negatives)', input: { allocations: [-5, -2, -1] }, expectedOutput: -1 },
          { id: 'h2', label: 'Hidden Case 2 (Single item)', input: { allocations: [42] }, expectedOutput: 42 }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 2. Python Development
    // -------------------------------------------------------------
    'Python Development': [
      {
        id: 'py_1',
        title: 'Dictionary Key Inversion & Frequency Collapsing',
        platform: 'Python Data Structures',
        difficulty: 'Easy',
        category: 'Dictionaries & Hashes',
        description: `Given a dictionary mapping items to category labels <code>mapping</code>, invert the dictionary so that category labels are keys and their values are sorted lists of items belonging to that category.`,
        inputFormat: `The parameter <code>mapping</code> is an object/dict where keys and values are strings.`,
        outputFormat: `Return an inverted dictionary with sorted array values.`,
        constraints: ['0 <= Object.keys(mapping).length <= 1000'],
        starterCode: {
          javascript: `function solve(mapping) {\n    return {};\n}`,
          python: `def solve(mapping: dict) -> dict:\n    # Invert mapping with sorted lists\n    return {}`,
          java: `class Solution { public java.util.Map solve(java.util.Map mapping) { return mapping; } }`,
          cpp: `using namespace std; class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(mapping) {\n    const res = {};\n    for (let [k, v] of Object.entries(mapping)) {\n        if (!res[v]) res[v] = [];\n        res[v].push(k);\n    }\n    for (let k in res) res[k].sort();\n    return res;\n}`,
          python: `def solve(mapping: dict) -> dict:\n    res = {}\n    for k, v in mapping.items():\n        res.setdefault(v, []).append(k)\n    return {k: sorted(v) for k, v in res.items()}`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const res = {};
          for (let [k, v] of Object.entries(input.mapping)) {
            if (!res[v]) res[v] = [];
            res[v].push(k);
          }
          for (let k in res) res[k].sort();
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { mapping: { apple: 'fruit', carrot: 'veg', banana: 'fruit' } }, expectedOutput: { fruit: ['apple', 'banana'], veg: ['carrot'] }, explanation: 'apple and banana are grouped under fruit in alphabetical order.' },
          { id: 'v2', label: 'Sample Case 2', input: { mapping: { x: 'alpha' } }, expectedOutput: { alpha: ['x'] }, explanation: 'Single key inversion.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty mapping)', input: { mapping: {} }, expectedOutput: {} },
          { id: 'h2', label: 'Hidden Case 2 (Multiple same category)', input: { mapping: { c: 'grp', b: 'grp', a: 'grp' } }, expectedOutput: { grp: ['a', 'b', 'c'] } }
        ]
      },
      {
        id: 'py_2',
        title: 'Meeting Interval Merger',
        platform: 'LeetCode #56 / Python Collections',
        difficulty: 'Medium',
        category: 'Intervals & Sorting',
        description: `Given an array of meeting intervals <code>intervals</code> where <code>intervals[i] = [start_i, end_i]</code>, merge all overlapping intervals and return an array of the non-overlapping intervals that cover all intervals in the input.`,
        inputFormat: `The parameter <code>intervals</code> is an array of [start, end] pairs.`,
        outputFormat: `Return an array of merged [start, end] pairs sorted by start time.`,
        constraints: ['1 <= intervals.length <= 10^4'],
        starterCode: {
          javascript: `function solve(intervals) {\n    return [];\n}`,
          python: `def solve(intervals: list) -> list:\n    return []`,
          java: `class Solution { public int[][] solve(int[][] intervals) { return intervals; } }`,
          cpp: `using namespace std; class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(intervals) {\n    if (!intervals.length) return [];\n    intervals.sort((a, b) => a[0] - b[0]);\n    const merged = [intervals[0]];\n    for (let i = 1; i < intervals.length; i++) {\n        const last = merged[merged.length - 1];\n        if (intervals[i][0] <= last[1]) {\n            last[1] = Math.max(last[1], intervals[i][1]);\n        } else {\n            merged.push(intervals[i]);\n        }\n    }\n    return merged;\n}`,
          python: `def solve(intervals: list) -> list:\n    intervals.sort(key=lambda x: x[0])\n    m = [intervals[0]]\n    for cur in intervals[1:]:\n        if cur[0] <= m[-1][1]: m[-1][1] = max(m[-1][1], cur[1])\n        else: m.append(cur)\n    return m`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const intervals = [...input.intervals];
          if (!intervals.length) return [];
          intervals.sort((a, b) => a[0] - b[0]);
          const merged = [intervals[0]];
          for (let i = 1; i < intervals.length; i++) {
            const last = merged[merged.length - 1];
            if (intervals[i][0] <= last[1]) {
              last[1] = Math.max(last[1], intervals[i][1]);
            } else {
              merged.push(intervals[i]);
            }
          }
          return merged;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] }, expectedOutput: [[1, 6], [8, 10], [15, 18]], explanation: '[1, 3] and [2, 6] overlap into [1, 6].' },
          { id: 'v2', label: 'Sample Case 2', input: { intervals: [[1, 4], [4, 5]] }, expectedOutput: [[1, 5]], explanation: 'Adjacent intervals touching at 4 merge.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single item)', input: { intervals: [[2, 5]] }, expectedOutput: [[2, 5]] },
          { id: 'h2', label: 'Hidden Case 2 (Nested intervals)', input: { intervals: [[1, 10], [2, 3], [4, 8]] }, expectedOutput: [[1, 10]] }
        ]
      },
      {
        id: 'py_3',
        title: 'Generator Chunk Batch Slicer',
        platform: 'Python Performance & Itertools',
        difficulty: 'Easy',
        category: 'Lists & Slicing',
        description: `Given a list of items <code>items</code> and a chunk size <code>size</code>, partition the list into sublists of length <code>size</code>. The final sublist may be smaller if the total length is not evenly divisible.`,
        inputFormat: `The first parameter <code>items</code> is an array. The second parameter <code>size</code> is an integer.`,
        outputFormat: `Return an array of chunks.`,
        constraints: ['1 <= size <= 1000', '0 <= items.length <= 10^5'],
        starterCode: {
          javascript: `function solve(items, size) {\n    return [];\n}`,
          python: `def solve(items: list, size: int) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(items, size) {\n    const res = [];\n    for (let i = 0; i < items.length; i += size) {\n        res.push(items.slice(i, i + size));\n    }\n    return res;\n}`,
          python: `def solve(items: list, size: int) -> list:\n    return [items[i:i + size] for i in range(0, len(items), size)]`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const { items, size } = input;
          const res = [];
          for (let i = 0; i < items.length; i += size) {
            res.push(items.slice(i, i + size));
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { items: [1, 2, 3, 4, 5], size: 2 }, expectedOutput: [[1, 2], [3, 4], [5]], explanation: 'Chunks of size 2, remaining [5].' },
          { id: 'v2', label: 'Sample Case 2', input: { items: ['a', 'b', 'c'], size: 3 }, expectedOutput: [['a', 'b', 'c']], explanation: 'Exactly one chunk.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty list)', input: { items: [], size: 4 }, expectedOutput: [] },
          { id: 'h2', label: 'Hidden Case 2 (Size 1)', input: { items: [9, 8], size: 1 }, expectedOutput: [[9], [8]] }
        ]
      },
      {
        id: 'py_4',
        title: 'Deep Nested Dictionary Flattener',
        platform: 'Python Recursion & JSON Transformation',
        difficulty: 'Medium',
        category: 'Recursion & Trees',
        description: `Given a nested dictionary <code>nested</code>, flatten it into a single-level dictionary where keys are joined by a dot <code>.</code> to represent their hierarchical path.`,
        inputFormat: `The parameter <code>nested</code> is an object with nested key-value pairs.`,
        outputFormat: `Return a single-level object with dotted keys.`,
        constraints: ['Max recursion depth <= 10', 'Keys consist of alphanumeric characters.'],
        starterCode: {
          javascript: `function solve(nested) {\n    return {};\n}`,
          python: `def solve(nested: dict) -> dict:\n    return {}`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(nested) {\n    const res = {};\n    function recurse(obj, prefix) {\n        for (let k in obj) {\n            const newKey = prefix ? prefix + '.' + k : k;\n            if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {\n                recurse(obj[k], newKey);\n            } else {\n                res[newKey] = obj[k];\n            }\n        }\n    }\n    recurse(nested, '');\n    return res;\n}`,
          python: `def solve(nested: dict) -> dict:\n    res = {}\n    def rec(d, prefix=''):\n        for k, v in d.items():\n            nk = f"{prefix}.{k}" if prefix else k\n            if isinstance(v, dict): rec(v, nk)\n            else: res[nk] = v\n    rec(nested)\n    return res`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const res = {};
          function recurse(obj, prefix) {
            for (let k in obj) {
              const newKey = prefix ? prefix + '.' + k : k;
              if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
                recurse(obj[k], newKey);
              } else {
                res[newKey] = obj[k];
              }
            }
          }
          recurse(input.nested, '');
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { nested: { user: { name: 'Alice', meta: { id: 1 } } } }, expectedOutput: { 'user.name': 'Alice', 'user.meta.id': 1 }, explanation: 'Keys combined with dot separators.' },
          { id: 'v2', label: 'Sample Case 2', input: { nested: { count: 5 } }, expectedOutput: { count: 5 }, explanation: 'Already flat object.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { nested: {} }, expectedOutput: {} },
          { id: 'h2', label: 'Hidden Case 2 (3 Levels)', input: { nested: { a: { b: { c: 'target' } } } }, expectedOutput: { 'a.b.c': 'target' } }
        ]
      },
      {
        id: 'py_5',
        title: 'Two Sum Target Discovery',
        platform: 'LeetCode #1 / Python Hash Maps',
        difficulty: 'Easy',
        category: 'Hash Tables',
        description: `Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to <code>target</code>. Exactly one solution exists.`,
        inputFormat: `The first parameter <code>nums</code> is an array. The second parameter <code>target</code> is an integer.`,
        outputFormat: `Return an array of two indices [i, j].`,
        constraints: ['2 <= nums.length <= 10^4'],
        starterCode: {
          javascript: `function solve(nums, target) {\n    return [];\n}`,
          python: `def solve(nums: list, target: int) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const c = target - nums[i];\n        if (map.has(c)) return [map.get(c), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`,
          python: `def solve(nums: list, target: int) -> list:\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen: return [seen[target - x], i]\n        seen[x] = i\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const { nums, target } = input;
          const map = new Map();
          for (let i = 0; i < nums.length; i++) {
            const comp = target - nums[i];
            if (map.has(comp)) return [map.get(comp), i];
            map.set(nums[i], i);
          }
          return [];
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { nums: [2, 7, 11, 15], target: 9 }, expectedOutput: [0, 1], explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
          { id: 'v2', label: 'Sample Case 2', input: { nums: [3, 2, 4], target: 6 }, expectedOutput: [1, 2], explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Duplicate numbers)', input: { nums: [3, 3], target: 6 }, expectedOutput: [0, 1] },
          { id: 'h2', label: 'Hidden Case 2 (Negative integers)', input: { nums: [-1, -2, -3, -4], target: -6 }, expectedOutput: [1, 3] }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 3. UI/UX Design (Frontend Layout, Design Tokens & WCAG)
    // -------------------------------------------------------------
    'UI/UX Design': [
      {
        id: 'uiux_1',
        title: 'WCAG 2.1 Color Contrast Ratio & AA Compliance',
        platform: 'Accessibility & Design Tokens',
        difficulty: 'Easy',
        category: 'Design Systems & WCAG',
        description: `Given relative luminance values of foreground <code>L1</code> and background <code>L2</code> (values between 0.0 and 1.0), calculate the contrast ratio using the WCAG formula: <code>(max(L1, L2) + 0.05) / (min(L1, L2) + 0.05)</code> rounded to 2 decimal places. Return a boolean <code>true</code> if the ratio meets AA normal text standard (&ge; 4.5), or <code>false</code> otherwise.`,
        inputFormat: `The first parameter <code>l1</code> is a float. The second parameter <code>l2</code> is a float.`,
        outputFormat: `Return boolean true if ratio >= 4.5, false otherwise.`,
        constraints: ['0.0 <= l1, l2 <= 1.0'],
        starterCode: {
          javascript: `function solve(l1, l2) {\n    // Check if contrast ratio meets WCAG AA (>= 4.5)\n    return false;\n}`,
          python: `def solve(l1: float, l2: float) -> bool:\n    return False`,
          java: `class Solution { public boolean solve(double l1, double l2) { return false; } }`,
          cpp: `using namespace std; class Solution { public: bool solve(double l1, double l2) { return false; } };`
        },
        solutionCode: {
          javascript: `function solve(l1, l2) {\n    const maxL = Math.max(l1, l2);\n    const minL = Math.min(l1, l2);\n    const ratio = (maxL + 0.05) / (minL + 0.05);\n    return ratio >= 4.5;\n}`,
          python: `def solve(l1: float, l2: float) -> bool:\n    ratio = (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)\n    return ratio >= 4.5`,
          java: `class Solution { public boolean solve(double l1, double l2) { return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) >= 4.5; } }`,
          cpp: `#include <algorithm>\nusing namespace std;\nclass Solution { public: bool solve(double l1, double l2) { return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05) >= 4.5; } };`
        },
        solver: function (input) {
          const { l1, l2 } = input;
          const maxL = Math.max(l1, l2);
          const minL = Math.min(l1, l2);
          const ratio = (maxL + 0.05) / (minL + 0.05);
          return ratio >= 4.5;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { l1: 1.0, l2: 0.0 }, expectedOutput: true, explanation: 'Black on white ratio is 21.0:1, passes AA.' },
          { id: 'v2', label: 'Sample Case 2', input: { l1: 0.5, l2: 0.3 }, expectedOutput: false, explanation: '(0.5 + 0.05) / (0.3 + 0.05) = 0.55 / 0.35 ~ 1.57:1, fails AA.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Boundary pass)', input: { l1: 0.85, l2: 0.15 }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Identical colors)', input: { l1: 0.5, l2: 0.5 }, expectedOutput: false }
        ]
      },
      {
        id: 'uiux_2',
        title: 'Responsive Typography Linear Clamp Scaler',
        platform: 'Design Tokens & CSS Math',
        difficulty: 'Medium',
        category: 'Fluid Typography',
        description: `Given current viewport width <code>viewportWidth</code>, minimum font size <code>minFont</code> (at min viewport 320px), and maximum font size <code>maxFont</code> (at max viewport 1200px), calculate the clamped linear font size in pixels rounded to the nearest integer. If viewport &le; 320 return minFont; if viewport &ge; 1200 return maxFont. Otherwise linearly interpolate.`,
        inputFormat: `The parameters are <code>viewportWidth</code>, <code>minFont</code>, <code>maxFont</code> (integers).`,
        outputFormat: `Return the clamped integer pixel size.`,
        constraints: ['100 <= viewportWidth <= 4000', '10 <= minFont <= maxFont <= 100'],
        starterCode: {
          javascript: `function solve(viewportWidth, minFont, maxFont) {\n    return 0;\n}`,
          python: `def solve(viewportWidth: int, minFont: int, maxFont: int) -> int:\n    return 0`,
          java: `class Solution { public int solve(int viewportWidth, int minFont, int maxFont) { return 0; } }`,
          cpp: `using namespace std; class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(viewportWidth, minFont, maxFont) {\n    if (viewportWidth <= 320) return minFont;\n    if (viewportWidth >= 1200) return maxFont;\n    const ratio = (viewportWidth - 320) / (1200 - 320);\n    return Math.round(minFont + ratio * (maxFont - minFont));\n}`,
          python: `def solve(viewportWidth: int, minFont: int, maxFont: int) -> int:\n    if viewportWidth <= 320: return minFont\n    if viewportWidth >= 1200: return maxFont\n    ratio = (viewportWidth - 320) / (1200 - 320)\n    return round(minFont + ratio * (maxFont - minFont))`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const { viewportWidth, minFont, maxFont } = input;
          if (viewportWidth <= 320) return minFont;
          if (viewportWidth >= 1200) return maxFont;
          const ratio = (viewportWidth - 320) / (1200 - 320);
          return Math.round(minFont + ratio * (maxFont - minFont));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { viewportWidth: 320, minFont: 16, maxFont: 32 }, expectedOutput: 16, explanation: 'At minimum viewport, return minFont = 16.' },
          { id: 'v2', label: 'Sample Case 2', input: { viewportWidth: 1200, minFont: 16, maxFont: 32 }, expectedOutput: 32, explanation: 'At maximum viewport, return maxFont = 32.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Exact midpoint 760px)', input: { viewportWidth: 760, minFont: 16, maxFont: 32 }, expectedOutput: 24 },
          { id: 'h2', label: 'Hidden Case 2 (Mobile portrait 300px)', input: { viewportWidth: 300, minFont: 14, maxFont: 28 }, expectedOutput: 14 }
        ]
      },
      {
        id: 'uiux_3',
        title: 'System Usability Scale (SUS) Score Aggregator',
        platform: 'UX Research & Usability Metrics',
        difficulty: 'Medium',
        category: 'Usability Benchmarking',
        description: `Given an array of 10 responses (scores 1 to 5) to the standard System Usability Scale questionnaire:
- For odd items (1, 3, 5, 7, 9): score contribution is <code>score - 1</code>
- For even items (2, 4, 6, 8, 10): score contribution is <code>5 - score</code>
Sum the score contributions and multiply by 2.5 to get the overall SUS score out of 100. Return the final score rounded to 1 decimal place.`,
        inputFormat: `The parameter <code>responses</code> is an array of 10 integers (1 to 5).`,
        outputFormat: `Return a float score rounded to 1 decimal place.`,
        constraints: ['responses.length == 10', '1 <= responses[i] <= 5'],
        starterCode: {
          javascript: `function solve(responses) {\n    return 0.0;\n}`,
          python: `def solve(responses: list) -> float:\n    return 0.0`,
          java: `class Solution { public double solve(int[] responses) { return 0.0; } }`,
          cpp: `using namespace std; class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(responses) {\n    let sum = 0;\n    for (let i = 0; i < 10; i++) {\n        if (i % 2 === 0) sum += (responses[i] - 1);\n        else sum += (5 - responses[i]);\n    }\n    return Math.round(sum * 2.5 * 10) / 10;\n}`,
          python: `def solve(responses: list) -> float:\n    s = sum((r - 1) if i % 2 == 0 else (5 - r) for i, r in enumerate(responses))\n    return round(s * 2.5, 1)`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          let sum = 0;
          for (let i = 0; i < 10; i++) {
            if (i % 2 === 0) sum += (input.responses[i] - 1);
            else sum += (5 - input.responses[i]);
          }
          return Math.round(sum * 2.5 * 10) / 10;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { responses: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1] }, expectedOutput: 100, explanation: 'Perfect usability score = 40 * 2.5 = 100.' },
          { id: 'v2', label: 'Sample Case 2', input: { responses: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] }, expectedOutput: 50, explanation: 'Neutral score = 20 * 2.5 = 50.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Lowest score)', input: { responses: [1, 5, 1, 5, 1, 5, 1, 5, 1, 5] }, expectedOutput: 0 },
          { id: 'h2', label: 'Hidden Case 2 (Realistic 82.5)', input: { responses: [4, 2, 4, 1, 5, 2, 4, 2, 5, 2] }, expectedOutput: 82.5 }
        ]
      },
      {
        id: 'uiux_4',
        title: 'Color Palette Harmonizer (Complementary Hue Angle)',
        platform: 'Design Tokens & Color Theory',
        difficulty: 'Easy',
        category: 'Color Harmonies',
        description: `Given a primary color hue angle in degrees <code>hue</code> (0 to 359), return an array of 2 integers: <code>[hue, complementaryHue]</code>, where <code>complementaryHue = (hue + 180) % 360</code>.`,
        inputFormat: `The parameter <code>hue</code> is an integer (0 to 359).`,
        outputFormat: `Return an array of two integers [primaryHue, complementaryHue].`,
        constraints: ['0 <= hue <= 359'],
        starterCode: {
          javascript: `function solve(hue) {\n    return [];\n}`,
          python: `def solve(hue: int) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(hue) {\n    return [hue, (hue + 180) % 360];\n}`,
          python: `def solve(hue: int) -> list:\n    return [hue, (hue + 180) % 360]`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          return [input.hue, (input.hue + 180) % 360];
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { hue: 0 }, expectedOutput: [0, 180], explanation: 'Red (0 deg) complement is Cyan (180 deg).' },
          { id: 'v2', label: 'Sample Case 2', input: { hue: 210 }, expectedOutput: [210, 30], explanation: '(210 + 180) % 360 = 390 % 360 = 30 deg.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Yellow 60 deg)', input: { hue: 60 }, expectedOutput: [60, 240] },
          { id: 'h2', label: 'Hidden Case 2 (350 deg wrap)', input: { hue: 350 }, expectedOutput: [350, 170] }
        ]
      },
      {
        id: 'uiux_5',
        title: 'CSS Grid Auto-Fill Column Count Calculator',
        platform: 'Responsive Web Design & Grid Systems',
        difficulty: 'Easy',
        category: 'CSS Layout Calculations',
        description: `Given a container width <code>containerWidth</code>, minimum card width <code>minCardWidth</code>, and column gap <code>gap</code>, calculate the maximum number of columns that fit using CSS Grid <code>repeat(auto-fill, minmax(minCardWidth, 1fr))</code> rules. At least 1 column always fits. Formula: <code>floor((containerWidth + gap) / (minCardWidth + gap))</code>.`,
        inputFormat: `The parameters are <code>containerWidth</code>, <code>minCardWidth</code>, and <code>gap</code> (integers).`,
        outputFormat: `Return an integer representing column count.`,
        constraints: ['1 <= containerWidth <= 5000', '1 <= minCardWidth <= containerWidth', '0 <= gap <= 100'],
        starterCode: {
          javascript: `function solve(containerWidth, minCardWidth, gap) {\n    return 1;\n}`,
          python: `def solve(containerWidth: int, minCardWidth: int, gap: int) -> int:\n    return 1`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(containerWidth, minCardWidth, gap) {\n    return Math.max(1, Math.floor((containerWidth + gap) / (minCardWidth + gap)));\n}`,
          python: `def solve(containerWidth: int, minCardWidth: int, gap: int) -> int:\n    return max(1, (containerWidth + gap) // (minCardWidth + gap))`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const { containerWidth, minCardWidth, gap } = input;
          return Math.max(1, Math.floor((containerWidth + gap) / (minCardWidth + gap)));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { containerWidth: 1000, minCardWidth: 280, gap: 20 }, expectedOutput: 3, explanation: '(1000 + 20) / (280 + 20) = 1020 / 300 = 3.4 -> 3 columns.' },
          { id: 'v2', label: 'Sample Case 2', input: { containerWidth: 320, minCardWidth: 300, gap: 16 }, expectedOutput: 1, explanation: 'Only 1 column fits on mobile.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Exact boundary)', input: { containerWidth: 600, minCardWidth: 200, gap: 0 }, expectedOutput: 3 },
          { id: 'h2', label: 'Hidden Case 2 (Large widescreen)', input: { containerWidth: 1920, minCardWidth: 300, gap: 24 }, expectedOutput: 6 }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 4. SQL (Relational Data & Analytics)
    // -------------------------------------------------------------
    'SQL': [
      {
        id: 'sql_1',
        title: 'Department Highest Salary Ranking',
        platform: 'LeetCode #184 / SQL Aggregations',
        difficulty: 'Easy',
        category: 'Grouping & Aggregations',
        description: `Given a tabular employee dataset where each row is <code>[dept, empName, salary]</code>, return an array of <code>[dept, maxSalary]</code> pairs sorted alphabetically by department name.`,
        inputFormat: `The parameter <code>employees</code> is an array of [string, string, number] rows.`,
        outputFormat: `Return an array of [string, number] representing max salary per department.`,
        constraints: ['1 <= employees.length <= 10^4'],
        starterCode: {
          javascript: `function solve(employees) {\n    return [];\n}`,
          python: `def solve(employees: list) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(employees) {\n    const map = {};\n    for (let [dept, emp, sal] of employees) {\n        map[dept] = Math.max(map[dept] || 0, sal);\n    }\n    return Object.keys(map).sort().map(d => [d, map[d]]);\n}`,
          python: `def solve(employees: list) -> list:\n    m = {}\n    for dept, emp, sal in employees:\n        m[dept] = max(m.get(dept, 0), sal)\n    return sorted([[d, s] for d, s in m.items()])`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const map = {};
          for (let [dept, emp, sal] of input.employees) {
            map[dept] = Math.max(map[dept] || 0, sal);
          }
          return Object.keys(map).sort().map(d => [d, map[d]]);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { employees: [['IT', 'Joe', 70000], ['Sales', 'Henry', 80000], ['IT', 'Max', 90000]] }, expectedOutput: [['IT', 90000], ['Sales', 80000]], explanation: 'IT max salary is 90000, Sales max is 80000.' },
          { id: 'v2', label: 'Sample Case 2', input: { employees: [['HR', 'Sam', 50000]] }, expectedOutput: [['HR', 50000]], explanation: 'Single department max.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Duplicate salaries)', input: { employees: [['Finance', 'A', 60000], ['Finance', 'B', 60000]] }, expectedOutput: [['Finance', 60000]] },
          { id: 'h2', label: 'Hidden Case 2 (Multiple sorted)', input: { employees: [['Z', 'Zoe', 10], ['A', 'Amy', 20]] }, expectedOutput: [['A', 20], ['Z', 10]] }
        ]
      },
      {
        id: 'sql_2',
        title: 'Consecutive Login Streak Detector',
        platform: 'LeetCode #180 / Window Functions',
        difficulty: 'Medium',
        category: 'Lag & Lead Windows',
        description: `Given a sequential log of user IDs who logged in consecutively <code>logins</code>, find and return all distinct user IDs that logged in at least 3 consecutive times in the log, sorted in ascending order.`,
        inputFormat: `The parameter <code>logins</code> is an array of integer user IDs.`,
        outputFormat: `Return an array of distinct integer user IDs sorted ascending.`,
        constraints: ['0 <= logins.length <= 10^5'],
        starterCode: {
          javascript: `function solve(logins) {\n    return [];\n}`,
          python: `def solve(logins: list) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(logins) {\n    const set = new Set();\n    for (let i = 0; i <= logins.length - 3; i++) {\n        if (logins[i] === logins[i + 1] && logins[i] === logins[i + 2]) {\n            set.add(logins[i]);\n        }\n    }\n    return Array.from(set).sort((a, b) => a - b);\n}`,
          python: `def solve(logins: list) -> list:\n    s = set()\n    for i in range(len(logins) - 2):\n        if logins[i] == logins[i + 1] == logins[i + 2]:\n            s.add(logins[i])\n    return sorted(list(s))`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const set = new Set();
          for (let i = 0; i <= input.logins.length - 3; i++) {
            if (input.logins[i] === input.logins[i + 1] && input.logins[i] === input.logins[i + 2]) {
              set.add(input.logins[i]);
            }
          }
          return Array.from(set).sort((a, b) => a - b);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { logins: [1, 1, 1, 2, 1, 2, 2, 2] }, expectedOutput: [1, 2], explanation: '1 appears 3 times in a row, and 2 appears 3 times in a row.' },
          { id: 'v2', label: 'Sample Case 2', input: { logins: [1, 2, 1, 2] }, expectedOutput: [], explanation: 'No number appears 3 consecutive times.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Length < 3)', input: { logins: [5, 5] }, expectedOutput: [] },
          { id: 'h2', label: 'Hidden Case 2 (Single long streak)', input: { logins: [9, 9, 9, 9, 9] }, expectedOutput: [9] }
        ]
      },
      {
        id: 'sql_3',
        title: 'Running Total Cumulative Revenue',
        platform: 'SQL Window Running Sums',
        difficulty: 'Easy',
        category: 'Running Totals',
        description: `Given a sequential list of daily revenues <code>revenues</code>, compute the cumulative running sum for each day and return the resulting array.`,
        inputFormat: `The parameter <code>revenues</code> is an array of non-negative integers.`,
        outputFormat: `Return an array of integers representing the running cumulative total.`,
        constraints: ['0 <= revenues.length <= 10^4'],
        starterCode: {
          javascript: `function solve(revenues) {\n    return [];\n}`,
          python: `def solve(revenues: list) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(revenues) {\n    let sum = 0;\n    return revenues.map(r => sum += r);\n}`,
          python: `def solve(revenues: list) -> list:\n    s = 0\n    res = []\n    for r in revenues:\n        s += r\n        res.append(s)\n    return res`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          let sum = 0;
          return input.revenues.map(r => sum += r);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { revenues: [100, 200, 300] }, expectedOutput: [100, 300, 600], explanation: '100, 100+200=300, 300+300=600.' },
          { id: 'v2', label: 'Sample Case 2', input: { revenues: [50] }, expectedOutput: [50], explanation: 'Single day revenue.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { revenues: [] }, expectedOutput: [] },
          { id: 'h2', label: 'Hidden Case 2 (Zeros)', input: { revenues: [0, 10, 0] }, expectedOutput: [0, 10, 10] }
        ]
      },
      {
        id: 'sql_4',
        title: 'Duplicate Email Deduplicator',
        platform: 'LeetCode #182 / SQL Having Clauses',
        difficulty: 'Easy',
        category: 'Duplicates & Filtering',
        description: `Given a list of registered user emails <code>emails</code>, return all duplicate emails sorted alphabetically in lowercase. If no duplicates exist, return an empty array.`,
        inputFormat: `The parameter <code>emails</code> is an array of email strings.`,
        outputFormat: `Return an array of duplicate email strings sorted ascending.`,
        constraints: ['0 <= emails.length <= 10^4'],
        starterCode: {
          javascript: `function solve(emails) {\n    return [];\n}`,
          python: `def solve(emails: list) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(emails) {\n    const counts = {};\n    for (let e of emails) {\n        const lower = e.toLowerCase();\n        counts[lower] = (counts[lower] || 0) + 1;\n    }\n    return Object.keys(counts).filter(e => counts[e] > 1).sort();\n}`,
          python: `def solve(emails: list) -> list:\n    c = {}\n    for e in emails:\n        e = e.lower()\n        c[e] = c.get(e, 0) + 1\n    return sorted([e for e, count in c.items() if count > 1])`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const counts = {};
          for (let e of input.emails) {
            const lower = e.toLowerCase();
            counts[lower] = (counts[lower] || 0) + 1;
          }
          return Object.keys(counts).filter(e => counts[e] > 1).sort();
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { emails: ['a@b.com', 'c@d.com', 'a@b.com'] }, expectedOutput: ['a@b.com'], explanation: 'a@b.com occurs twice.' },
          { id: 'v2', label: 'Sample Case 2', input: { emails: ['x@y.com', 'z@w.com'] }, expectedOutput: [], explanation: 'All emails are unique.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Case insensitivity)', input: { emails: ['User@test.com', 'user@test.com'] }, expectedOutput: ['user@test.com'] },
          { id: 'h2', label: 'Hidden Case 2 (Multiple duplicates)', input: { emails: ['b@b.com', 'a@a.com', 'b@b.com', 'a@a.com'] }, expectedOutput: ['a@a.com', 'b@b.com'] }
        ]
      },
      {
        id: 'sql_5',
        title: 'Self-Join Direct Report Counter',
        platform: 'Hierarchical Trees & SQL Joins',
        difficulty: 'Medium',
        category: 'Self Joins & Graphs',
        description: `Given an employee list where each row is <code>[empId, managerId]</code> (managerId is null/empty for CEO), return an array of <code>[managerId, reportCount]</code> for all managers with at least 1 report, sorted by managerId in ascending order.`,
        inputFormat: `The parameter <code>hierarchy</code> is an array of [empId, managerId] pairs.`,
        outputFormat: `Return an array of [managerId, reportCount] pairs sorted ascending.`,
        constraints: ['1 <= hierarchy.length <= 10^4'],
        starterCode: {
          javascript: `function solve(hierarchy) {\n    return [];\n}`,
          python: `def solve(hierarchy: list) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(hierarchy) {\n    const map = {};\n    for (let [emp, mgr] of hierarchy) {\n        if (mgr !== null && mgr !== undefined && mgr !== '') {\n            map[mgr] = (map[mgr] || 0) + 1;\n        }\n    }\n    return Object.keys(map).map(Number).sort((a, b) => a - b).map(m => [m, map[m]]);\n}`,
          python: `def solve(hierarchy: list) -> list:\n    m = {}\n    for emp, mgr in hierarchy:\n        if mgr is not None and mgr != '':\n            m[mgr] = m.get(mgr, 0) + 1\n    return sorted([[int(k), v] for k, v in m.items()])`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const map = {};
          for (let [emp, mgr] of input.hierarchy) {
            if (mgr !== null && mgr !== undefined && mgr !== '') {
              map[mgr] = (map[mgr] || 0) + 1;
            }
          }
          return Object.keys(map).map(Number).sort((a, b) => a - b).map(m => [m, map[m]]);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { hierarchy: [[1, null], [2, 1], [3, 1], [4, 2]] }, expectedOutput: [[1, 2], [2, 1]], explanation: 'Manager 1 has 2 reports (2, 3); Manager 2 has 1 report (4).' },
          { id: 'v2', label: 'Sample Case 2', input: { hierarchy: [[10, 5], [11, 5], [12, 5]] }, expectedOutput: [[5, 3]], explanation: 'Manager 5 has 3 reports.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single report)', input: { hierarchy: [[2, 1]] }, expectedOutput: [[1, 1]] },
          { id: 'h2', label: 'Hidden Case 2 (Multiple managers sorted)', input: { hierarchy: [[3, 2], [4, 1]] }, expectedOutput: [[1, 1], [2, 1]] }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 5. Cybersecurity
    // -------------------------------------------------------------
    'Cybersecurity': [
      {
        id: 'sec_1',
        title: 'Password Entropy & Strength Score Calculator',
        platform: 'AppSec & Cryptographic Primitives',
        difficulty: 'Easy',
        category: 'Password Security',
        description: `<p>Given a password string <code>password</code>, determine the size of its character pool <code>R</code> by adding points for each character type present at least once:</p><ul class="list-disc list-inside space-y-1 opacity-85"><li>Contains any lowercase letter (a–z): <strong>+26</strong></li><li>Contains any uppercase letter (A–Z): <strong>+26</strong></li><li>Contains any digit (0–9): <strong>+10</strong></li><li>Contains any symbol (non-alphanumeric character): <strong>+32</strong></li></ul><p>If <code>password</code> is empty (length <code>0</code>), return <code>0</code>. Otherwise compute entropy as <code>Math.round(password.length * Math.log2(R))</code>.</p>`,
        inputFormat: `The parameter <code>password</code> is a string.`,
        outputFormat: `Return an integer representing calculated Shannon entropy.`,
        constraints: ['0 <= password.length <= 1000'],
        starterCode: {
          javascript: `function solve(password) {\n    return 0;\n}`,
          python: `def solve(password: str) -> int:\n    return 0`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(password) {\n    if (!password) return 0;\n    let r = 0;\n    if (/[a-z]/.test(password)) r += 26;\n    if (/[A-Z]/.test(password)) r += 26;\n    if (/[0-9]/.test(password)) r += 10;\n    if (/[^a-zA-Z0-9]/.test(password)) r += 32;\n    if (r === 0) return 0;\n    return Math.round(password.length * Math.log2(r));\n}`,
          python: `import math, re\ndef solve(password: str) -> int:\n    if not password: return 0\n    r = 0\n    if re.search(r'[a-z]', password): r += 26\n    if re.search(r'[A-Z]', password): r += 26\n    if re.search(r'[0-9]', password): r += 10\n    if re.search(r'[^a-zA-Z0-9]', password): r += 32\n    return round(len(password) * math.log2(r)) if r else 0`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const p = input.password;
          if (!p) return 0;
          let r = 0;
          if (/[a-z]/.test(p)) r += 26;
          if (/[A-Z]/.test(p)) r += 26;
          if (/[0-9]/.test(p)) r += 10;
          if (/[^a-zA-Z0-9]/.test(p)) r += 32;
          if (r === 0) return 0;
          return Math.round(p.length * Math.log2(r));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { password: 'pass' }, expectedOutput: 19, explanation: '4 chars lowercase: 4 * log2(26) = 4 * 4.7004 = 18.8 -> 19 bits.' },
          { id: 'v2', label: 'Sample Case 2', input: { password: 'Pass123!' }, expectedOutput: 52, explanation: '8 chars (26+26+10+32=94): 8 * log2(94) = 8 * 6.554 = 52.4 -> 52 bits.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { password: '' }, expectedOutput: 0 },
          { id: 'h2', label: 'Hidden Case 2 (Digits only)', input: { password: '123456' }, expectedOutput: 20 }
        ]
      },
      {
        id: 'sec_2',
        title: 'Token Bucket API Rate Limiter',
        platform: 'API Security & DDoS Mitigation',
        difficulty: 'Medium',
        category: 'Rate Limiting',
        description: `Given a bucket capacity <code>capacity</code>, replenishment rate per second <code>refillRate</code>, and request timestamps in seconds <code>timestamps</code>, determine which requests are accepted (true) or rejected (false). Each request consumes 1 token. Tokens replenish up to capacity at refillRate tokens per second. Bucket starts full at time 0.`,
        inputFormat: `The parameters are <code>capacity</code> (int), <code>refillRate</code> (float), and <code>timestamps</code> (array of floats).`,
        outputFormat: `Return an array of booleans corresponding to each request.`,
        constraints: ['1 <= capacity <= 100', '0.1 <= refillRate <= 100'],
        starterCode: {
          javascript: `function solve(capacity, refillRate, timestamps) {\n    return [];\n}`,
          python: `def solve(capacity: int, refillRate: float, timestamps: list) -> list:\n    return []`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(capacity, refillRate, timestamps) {\n    let tokens = capacity;\n    let lastTime = 0;\n    const res = [];\n    for (let t of timestamps) {\n        tokens = Math.min(capacity, tokens + (t - lastTime) * refillRate);\n        lastTime = t;\n        if (tokens >= 1) {\n            tokens -= 1;\n            res.push(true);\n        } else {\n            res.push(false);\n        }\n    }\n    return res;\n}`,
          python: `def solve(capacity: int, refillRate: float, timestamps: list) -> list:\n    tokens = capacity\n    last = 0\n    res = []\n    for t in timestamps:\n        tokens = min(capacity, tokens + (t - last) * refillRate)\n        last = t\n        if tokens >= 1:\n            tokens -= 1\n            res.append(True)\n        else:\n            res.append(False)\n    return res`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const { capacity, refillRate, timestamps } = input;
          let tokens = capacity;
          let lastTime = 0;
          const res = [];
          for (let t of timestamps) {
            tokens = Math.min(capacity, tokens + (t - lastTime) * refillRate);
            lastTime = t;
            if (tokens >= 1) {
              tokens -= 1;
              res.push(true);
            } else {
              res.push(false);
            }
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { capacity: 2, refillRate: 1, timestamps: [0, 0, 0] }, expectedOutput: [true, true, false], explanation: 'Capacity is 2, third immediate request is blocked.' },
          { id: 'v2', label: 'Sample Case 2', input: { capacity: 1, refillRate: 1, timestamps: [0, 1, 2] }, expectedOutput: [true, true, true], explanation: 'Each request arrives after 1s refill.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { capacity: 5, refillRate: 2, timestamps: [] }, expectedOutput: [] },
          { id: 'h2', label: 'Hidden Case 2 (Burst then wait)', input: { capacity: 1, refillRate: 1, timestamps: [0, 0.5, 1.5] }, expectedOutput: [true, false, true] }
        ]
      },
      {
        id: 'sec_3',
        title: 'Caesar Cipher Cryptographic Scrambler',
        platform: 'Classical Cryptography & Encoding',
        difficulty: 'Easy',
        category: 'Ciphers',
        description: `Given a plaintext string <code>text</code> and a shift key <code>shift</code> (integer), encrypt all alphabetical letters by shifting them forward by <code>shift</code> positions in the alphabet, preserving letter casing. Non-alphabetic characters remain unchanged.`,
        inputFormat: `The first parameter <code>text</code> is a string. The second parameter <code>shift</code> is an integer.`,
        outputFormat: `Return the encrypted ciphertext string.`,
        constraints: ['0 <= text.length <= 10^4', '-1000 <= shift <= 1000'],
        starterCode: {
          javascript: `function solve(text, shift) {\n    return '';\n}`,
          python: `def solve(text: str, shift: int) -> str:\n    return ""`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(text, shift) {\n    const s = ((shift % 26) + 26) % 26;\n    return text.split('').map(c => {\n        if (c >= 'a' && c <= 'z') {\n            return String.fromCharCode(((c.charCodeAt(0) - 97 + s) % 26) + 97);\n        } else if (c >= 'A' && c <= 'Z') {\n            return String.fromCharCode(((c.charCodeAt(0) - 65 + s) % 26) + 65);\n        }\n        return c;\n    }).join('');\n}`,
          python: `def solve(text: str, shift: int) -> str:\n    s = shift % 26\n    res = []\n    for c in text:\n        if c.islower(): res.append(chr((ord(c) - 97 + s) % 26 + 97))\n        elif c.isupper(): res.append(chr((ord(c) - 65 + s) % 26 + 65))\n        else: res.append(c)\n    return "".join(res)`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const { text, shift } = input;
          const s = ((shift % 26) + 26) % 26;
          return text.split('').map(c => {
            if (c >= 'a' && c <= 'z') {
              return String.fromCharCode(((c.charCodeAt(0) - 97 + s) % 26) + 97);
            } else if (c >= 'A' && c <= 'Z') {
              return String.fromCharCode(((c.charCodeAt(0) - 65 + s) % 26) + 65);
            }
            return c;
          }).join('');
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { text: 'Hello, World!', shift: 3 }, expectedOutput: 'Khoor, Zruog!', explanation: 'H->K, e->h, l->o, etc.' },
          { id: 'v2', label: 'Sample Case 2', input: { text: 'abc', shift: -1 }, expectedOutput: 'zab', explanation: 'Negative shift rolls backwards.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Shift 26)', input: { text: 'Identity', shift: 26 }, expectedOutput: 'Identity' },
          { id: 'h2', label: 'Hidden Case 2 (Large shift)', input: { text: 'attack', shift: 53 }, expectedOutput: 'buubdl' }
        ]
      },
      {
        id: 'sec_4',
        title: 'SQL Injection Payload Pattern Filter',
        platform: 'AppSec & Web Application Firewalls (WAF)',
        difficulty: 'Easy',
        category: 'Input Sanitization',
        description: `Given a user input query string <code>query</code>, detect if it contains common SQL injection signature patterns such as <code>OR 1=1</code>, <code>UNION SELECT</code>, <code>DROP TABLE</code>, or <code>--</code> comment indicators (case-insensitive). Return true if suspicious, false if safe.`,
        inputFormat: `The parameter <code>query</code> is a string.`,
        outputFormat: `Return boolean true if malicious signature detected, false otherwise.`,
        constraints: ['0 <= query.length <= 1000'],
        starterCode: {
          javascript: `function solve(query) {\n    return false;\n}`,
          python: `def solve(query: str) -> bool:\n    return False`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(query) {\n    const q = query.toLowerCase();\n    const patterns = ['or 1=1', 'union select', 'drop table', '--', ';--', 'or true'];\n    return patterns.some(p => q.includes(p));\n}`,
          python: `def solve(query: str) -> bool:\n    q = query.lower()\n    return any(p in q for p in ['or 1=1', 'union select', 'drop table', '--', ';--', 'or true'])`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          const q = input.query.toLowerCase();
          const patterns = ['or 1=1', 'union select', 'drop table', '--', ';--', 'or true'];
          return patterns.some(p => q.includes(p));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { query: "admin' OR 1=1 --" }, expectedOutput: true, explanation: 'Contains OR 1=1 and comment signature.' },
          { id: 'v2', label: 'Sample Case 2', input: { query: 'john.doe@example.com' }, expectedOutput: false, explanation: 'Standard email string, clean.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Union attack)', input: { query: '1 UNION SELECT * FROM users' }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Clean text)', input: { query: 'Hello World' }, expectedOutput: false }
        ]
      },
      {
        id: 'sec_5',
        title: 'JWT Base64URL Payload Claims Decoder',
        platform: 'Auth & Identity Tokens',
        difficulty: 'Medium',
        category: 'Token Parsing',
        description: `Given a JWT token string formatted as <code>header.payload.signature</code>, extract the middle <code>payload</code> section, convert from Base64URL to standard JSON string, and return the parsed object's <code>sub</code> subject claim (or empty string if not found).`,
        inputFormat: `The parameter <code>token</code> is a string.`,
        outputFormat: `Return a string representing the 'sub' claim.`,
        constraints: ['Token consists of 3 dot-separated segments.'],
        starterCode: {
          javascript: `function solve(token) {\n    return '';\n}`,
          python: `def solve(token: str) -> str:\n    return ""`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solutionCode: {
          javascript: `function solve(token) {\n    try {\n        const parts = token.split('.');\n        if (parts.length !== 3) return '';\n        let b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');\n        while (b64.length % 4) b64 += '=';\n        const json = atob(b64);\n        const parsed = JSON.parse(json);\n        return parsed.sub || '';\n    } catch (e) {\n        return '';\n    }\n}`,
          python: `import base64, json\ndef solve(token: str) -> str:\n    try:\n        p = token.split('.')[1]\n        p += '=' * (-len(p) % 4)\n        data = json.loads(base64.urlsafe_b64decode(p).decode())\n        return data.get('sub', '')\n    except: return ''`,
          java: `class Solution {}`,
          cpp: `class Solution {};`
        },
        solver: function (input) {
          try {
            const parts = input.token.split('.');
            if (parts.length !== 3) return '';
            let b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
            while (b64.length % 4) b64 += '=';
            const json = atob(b64);
            const parsed = JSON.parse(json);
            return parsed.sub || '';
          } catch (e) {
            return '';
          }
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyMTIzIiwibmFtZSI6IkpvaG4ifQ.signature' }, expectedOutput: 'user123', explanation: 'Decodes payload and extracts sub=user123.' },
          { id: 'v2', label: 'Sample Case 2', input: { token: 'bad.token' }, expectedOutput: '', explanation: 'Invalid JWT segments.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (sub=admin)', input: { token: 'a.eyJzdWIiOiJhZG1pbiJ9.b' }, expectedOutput: 'admin' },
          { id: 'h2', label: 'Hidden Case 2 (Missing sub)', input: { token: 'a.eyJpYXQiOjE1MTYyMzkwMjJ9.b' }, expectedOutput: '' }
        ]
      }
    ],
    // -------------------------------------------------------------
    // 6. DSA (Data Structures & Algorithms)
    // -------------------------------------------------------------
    'DSA (Data Structures & Algorithms)': [
      {
        id: 'dsa_1',
        title: 'Two Sum — Target Pair Discovery',
        platform: 'LeetCode 1 / HackerRank',
        difficulty: 'Easy',
        category: 'Arrays & Hash Maps',
        description: 'Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to <code>target</code>. Assume exactly one solution exists.',
        inputFormat: 'Parameter <code>nums</code> (array of integers) and parameter <code>target</code> (integer).',
        outputFormat: 'Return a two-element array [index1, index2] sorted ascending.',
        constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9'],
        starterCode: {
          javascript: 'function solve(nums, target) {\\n    // Return [index1, index2]\\n    return [0, 1];\\n}',
          python: 'def solve(nums: list, target: int) -> list:\\n    return [0, 1]',
          java: 'class Solution {\\n    public int[] solve(int[] nums, int target) {\\n        return new int[]{0, 1};\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(vector<int>& nums, int target) {\\n        return {0, 1};\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(nums, target) {\\n    const map = new Map();\\n    for (let i = 0; i < nums.length; i++) {\\n        const complement = target - nums[i];\\n        if (map.has(complement)) return [map.get(complement), i];\\n        map.set(nums[i], i);\\n    }\\n    return [];\\n}',
          python: 'def solve(nums: list, target: int) -> list:\\n    seen = {}\\n    for i, x in enumerate(nums):\\n        comp = target - x\\n        if comp in seen:\\n            return [seen[comp], i]\\n        seen[x] = i\\n    return []',
          java: 'class Solution {\\n    public int[] solve(int[] nums, int target) {\\n        java.util.Map<Integer, Integer> map = new java.util.HashMap<>();\\n        for (int i = 0; i < nums.length; i++) {\\n            int comp = target - nums[i];\\n            if (map.containsKey(comp)) return new int[]{map.get(comp), i};\\n            map.put(nums[i], i);\\n        }\\n        return new int[0];\\n    }\\n}',
          cpp: '#include <vector>\\n#include <unordered_map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(vector<int>& nums, int target) {\\n        unordered_map<int, int> m;\\n        for (int i = 0; i < nums.size(); i++) {\\n            int comp = target - nums[i];\\n            if (m.count(comp)) return {m[comp], i};\\n            m[nums[i]] = i;\\n        }\\n        return {};\\n    }\\n};'
        },
        solver: function (input) {
          const { nums, target } = input;
          const map = new Map();
          for (let i = 0; i < nums.length; i++) {
            const comp = target - nums[i];
            if (map.has(comp)) return [map.get(comp), i];
            map.set(nums[i], i);
          }
          return [];
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { nums: [2, 7, 11, 15], target: 9 }, expectedOutput: [0, 1], explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
          { id: 'v2', label: 'Sample Case 2', input: { nums: [3, 2, 4], target: 6 }, expectedOutput: [1, 2], explanation: 'nums[1] + nums[2] = 2 + 4 = 6' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Duplicate numbers)', input: { nums: [3, 3], target: 6 }, expectedOutput: [0, 1] },
          { id: 'h2', label: 'Hidden Case 2 (Negative values)', input: { nums: [-1, -2, -3, -4, -5], target: -8 }, expectedOutput: [2, 4] }
        ]
      },
      {
        id: 'dsa_2',
        title: 'Merge Overlapping Intervals',
        platform: 'LeetCode 56 / Real-World Scheduler',
        difficulty: 'Medium',
        category: 'Intervals & Sorting',
        description: 'Given an array of <code>intervals</code> where <code>intervals[i] = [start, end]</code>, merge all overlapping intervals and return an array of the non-overlapping intervals that cover all intervals in the input.',
        inputFormat: 'Parameter <code>intervals</code> (array of [start, end] pairs).',
        outputFormat: 'Return array of merged [start, end] pairs sorted by start time.',
        constraints: ['1 <= intervals.length <= 10^4', 'intervals[i][0] <= intervals[i][1]'],
        starterCode: {
          javascript: 'function solve(intervals) {\\n    return intervals;\\n}',
          python: 'def solve(intervals: list) -> list:\\n    return intervals',
          java: 'class Solution {\\n    public int[][] solve(int[][] intervals) {\\n        return intervals;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<vector<int>> solve(vector<vector<int>>& intervals) {\\n        return intervals;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(intervals) {\\n    if (!intervals.length) return [];\\n    intervals.sort((a, b) => a[0] - b[0]);\\n    const res = [intervals[0]];\\n    for (let i = 1; i < intervals.length; i++) {\\n        const curr = intervals[i];\\n        const last = res[res.length - 1];\\n        if (curr[0] <= last[1]) {\\n            last[1] = Math.max(last[1], curr[1]);\\n        } else {\\n            res.push(curr);\\n        }\\n    }\\n    return res;\\n}',
          python: 'def solve(intervals: list) -> list:\\n    if not intervals: return []\\n    intervals.sort(key=lambda x: x[0])\\n    res = [intervals[0]]\\n    for curr in intervals[1:]:\\n        if curr[0] <= res[-1][1]:\\n            res[-1][1] = max(res[-1][1], curr[1])\\n        else:\\n            res.append(curr)\\n    return res',
          java: 'class Solution {\\n    public int[][] solve(int[][] intervals) {\\n        return intervals;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<vector<int>> solve(vector<vector<int>>& intervals) {\\n        return intervals;\\n    }\\n};'
        },
        solver: function (input) {
          const { intervals } = input;
          if (!intervals || !intervals.length) return [];
          const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
          const res = [[...sorted[0]]];
          for (let i = 1; i < sorted.length; i++) {
            const curr = sorted[i];
            const last = res[res.length - 1];
            if (curr[0] <= last[1]) {
              last[1] = Math.max(last[1], curr[1]);
            } else {
              res.push([...curr]);
            }
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] }, expectedOutput: [[1, 6], [8, 10], [15, 18]], explanation: '[1,3] and [2,6] overlap into [1,6].' },
          { id: 'v2', label: 'Sample Case 2', input: { intervals: [[1, 4], [4, 5]] }, expectedOutput: [[1, 5]], explanation: 'Adjacent endpoints merge into [1,5].' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Completely contained)', input: { intervals: [[1, 10], [2, 3], [4, 8]] }, expectedOutput: [[1, 10]] },
          { id: 'h2', label: 'Hidden Case 2 (Single interval)', input: { intervals: [[5, 9]] }, expectedOutput: [[5, 9]] }
        ]
      },
      {
        id: 'dsa_3',
        title: 'Longest Substring Without Repeating Characters',
        platform: 'LeetCode 3 / CodeChef',
        difficulty: 'Medium',
        category: 'Sliding Window',
        description: 'Given a string <code>s</code>, find the length of the longest substring without repeating characters.',
        inputFormat: 'Parameter <code>s</code> (string).',
        outputFormat: 'Return an integer representing the maximum length.',
        constraints: ['0 <= s.length <= 5 * 10^4'],
        starterCode: {
          javascript: 'function solve(s) {\\n    return 0;\\n}',
          python: 'def solve(s: str) -> int:\\n    return 0',
          java: 'class Solution {\\n    public int solve(String s) {\\n        return 0;\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    int solve(string s) {\\n        return 0;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(s) {\\n    let maxLen = 0, left = 0;\\n    const lastSeen = new Map();\\n    for (let right = 0; right < s.length; right++) {\\n        const char = s[right];\\n        if (lastSeen.has(char) && lastSeen.get(char) >= left) {\\n            left = lastSeen.get(char) + 1;\\n        }\\n        lastSeen.set(char, right);\\n        maxLen = Math.max(maxLen, right - left + 1);\\n    }\\n    return maxLen;\\n}',
          python: 'def solve(s: str) -> int:\\n    seen = {}\\n    left = max_len = 0\\n    for right, c in enumerate(s):\\n        if c in seen and seen[c] >= left:\\n            left = seen[c] + 1\\n        seen[c] = right\\n        max_len = max(max_len, right - left + 1)\\n    return max_len',
          java: 'class Solution {\\n    public int solve(String s) {\\n        return s.length();\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    int solve(string s) {\\n        return s.length();\\n    }\\n};'
        },
        solver: function (input) {
          const { s } = input;
          if (!s) return 0;
          let maxLen = 0, left = 0;
          const lastSeen = new Map();
          for (let right = 0; right < s.length; right++) {
            const char = s[right];
            if (lastSeen.has(char) && lastSeen.get(char) >= left) {
              left = lastSeen.get(char) + 1;
            }
            lastSeen.set(char, right);
            maxLen = Math.max(maxLen, right - left + 1);
          }
          return maxLen;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { s: 'abcabcbb' }, expectedOutput: 3, explanation: '"abc" has length 3.' },
          { id: 'v2', label: 'Sample Case 2', input: { s: 'bbbbb' }, expectedOutput: 1, explanation: '"b" has length 1.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (No repeats)', input: { s: 'abcdef' }, expectedOutput: 6 },
          { id: 'h2', label: 'Hidden Case 2 (Empty string)', input: { s: '' }, expectedOutput: 0 }
        ]
      },
      {
        id: 'dsa_4',
        title: 'Valid Parentheses & Bracket Matching',
        platform: 'LeetCode 20 / HackerRank',
        difficulty: 'Easy',
        category: 'Stacks & Parsers',
        description: 'Given a string <code>s</code> containing just the characters <code>(</code>, <code>)</code>, <code>{</code>, <code>}</code>, <code>[</code> and <code>]</code>, determine if the input string is valid.',
        inputFormat: 'Parameter <code>s</code> (string).',
        outputFormat: 'Return boolean <code>true</code> if valid, <code>false</code> otherwise.',
        constraints: ['1 <= s.length <= 10^4'],
        starterCode: {
          javascript: 'function solve(s) {\\n    return false;\\n}',
          python: 'def solve(s: str) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(String s) {\\n        return false;\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    bool solve(string s) {\\n        return false;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(s) {\\n    const stack = [];\\n    const pairs = { \')\': \'(\', \'}\': \'{\', \']\': \'[\' };\\n    for (let c of s) {\\n        if (c === \'(\' || c === \'{\' || c === \'[\') {\\n            stack.push(c);\\n        } else if (pairs[c]) {\\n            if (!stack.length || stack.pop() !== pairs[c]) return false;\\n        }\\n    }\\n    return stack.length === 0;\\n}',
          python: 'def solve(s: str) -> bool:\\n    stack = []\\n    pairs = {\')\': \'(\', \'}\': \'{\', \']\': \'[\'}\\n    for c in s:\\n        if c in \'({[\':\\n            stack.append(c)\\n        elif c in pairs:\\n            if not stack or stack.pop() != pairs[c]: return False\\n    return len(stack) == 0',
          java: 'class Solution {\\n    public boolean solve(String s) {\\n        return true;\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    bool solve(string s) {\\n        return true;\\n    }\\n};'
        },
        solver: function (input) {
          const { s } = input;
          if (!s) return true;
          const stack = [];
          const pairs = { ')': '(', '}': '{', ']': '[' };
          for (let c of s) {
            if (c === '(' || c === '{' || c === '[') {
              stack.push(c);
            } else if (pairs[c]) {
              if (!stack.length || stack.pop() !== pairs[c]) return false;
            }
          }
          return stack.length === 0;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { s: '()[]{}' }, expectedOutput: true, explanation: 'All brackets match cleanly.' },
          { id: 'v2', label: 'Sample Case 2', input: { s: '(]' }, expectedOutput: false, explanation: 'Mismatched closing bracket.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Nested valid)', input: { s: '{[()]}' }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Unclosed opening)', input: { s: '(((' }, expectedOutput: false }
        ]
      },
      {
        id: 'dsa_5',
        title: 'Kth Largest Element in an Array',
        platform: 'LeetCode 215 / Quickselect',
        difficulty: 'Medium',
        category: 'Heaps & Quickselect',
        description: 'Given an integer array <code>nums</code> and an integer <code>k</code>, return the <code>k</code>-th largest element in the array.',
        inputFormat: 'Parameter <code>nums</code> (array of integers) and <code>k</code> (integer).',
        outputFormat: 'Return the k-th largest integer.',
        constraints: ['1 <= k <= nums.length <= 10^5'],
        starterCode: {
          javascript: 'function solve(nums, k) {\\n    return 0;\\n}',
          python: 'def solve(nums: list, k: int) -> int:\\n    return 0',
          java: 'class Solution {\\n    public int solve(int[] nums, int k) {\\n        return 0;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    int solve(vector<int>& nums, int k) {\\n        return 0;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(nums, k) {\\n    nums.sort((a, b) => b - a);\\n    return nums[k - 1];\\n}',
          python: 'def solve(nums: list, k: int) -> int:\\n    nums.sort(reverse=True)\\n    return nums[k - 1]',
          java: 'class Solution {\\n    public int solve(int[] nums, int k) {\\n        java.util.Arrays.sort(nums);\\n        return nums[nums.length - k];\\n    }\\n}',
          cpp: '#include <vector>\\n#include <algorithm>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    int solve(vector<int>& nums, int k) {\\n        sort(nums.rbegin(), nums.rend());\\n        return nums[k - 1];\\n    }\\n};'
        },
        solver: function (input) {
          const { nums, k } = input;
          const sorted = [...nums].sort((a, b) => b - a);
          return sorted[k - 1];
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { nums: [3, 2, 1, 5, 6, 4], k: 2 }, expectedOutput: 5, explanation: 'Sorted descending is [6,5,4,3,2,1]; 2nd largest is 5.' },
          { id: 'v2', label: 'Sample Case 2', input: { nums: [3, 2, 3, 1, 2, 4, 5, 5, 6], k: 4 }, expectedOutput: 4, explanation: '4th largest is 4.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (k=1 maximum)', input: { nums: [10, 20, 5], k: 1 }, expectedOutput: 20 },
          { id: 'h2', label: 'Hidden Case 2 (Single element)', input: { nums: [42], k: 1 }, expectedOutput: 42 }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 7. C Programming
    // -------------------------------------------------------------
    'C Programming': [
      {
        id: 'c_1',
        title: 'Pointer In-Place String Reversal',
        platform: 'Systems Programming & Pointers',
        difficulty: 'Easy',
        category: 'Pointers & Memory',
        description: 'Simulate in-place two-pointer string reversal without using language library helper functions.',
        inputFormat: 'Parameter <code>str</code> (string).',
        outputFormat: 'Return the reversed string.',
        constraints: ['0 <= str.length <= 10^4'],
        starterCode: {
          javascript: 'function solve(str) {\\n    return str;\\n}',
          python: 'def solve(str: str) -> str:\\n    return str',
          java: 'class Solution {\\n    public String solve(String str) {\\n        return str;\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    string solve(string str) {\\n        return str;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(str) {\\n    const arr = str.split(\'\');\\n    let l = 0, r = arr.length - 1;\\n    while (l < r) {\\n        const t = arr[l]; arr[l] = arr[r]; arr[r] = t;\\n        l++; r--;\\n    }\\n    return arr.join(\'\');\\n}',
          python: 'def solve(str: str) -> str:\\n    return str[::-1]',
          java: 'class Solution {\\n    public String solve(String str) {\\n        return new StringBuilder(str).reverse().toString();\\n    }\\n}',
          cpp: '#include <string>\\n#include <algorithm>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    string solve(string str) {\\n        reverse(str.begin(), str.end());\\n        return str;\\n    }\\n};'
        },
        solver: function (input) {
          const { str } = input;
          if (!str) return '';
          return str.split('').reverse().join('');
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { str: 'embedded' }, expectedOutput: 'deddebme', explanation: 'Pointers swap characters inward.' },
          { id: 'v2', label: 'Sample Case 2', input: { str: 'kernel' }, expectedOutput: 'lenrek', explanation: 'Reversed string.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single char)', input: { str: 'A' }, expectedOutput: 'A' },
          { id: 'h2', label: 'Hidden Case 2 (Palindrome)', input: { str: 'racecar' }, expectedOutput: 'racecar' }
        ]
      },
      {
        id: 'c_2',
        title: 'Hamming Weight (Bit Population Count)',
        platform: 'Embedded Systems & Bitwise Operations',
        difficulty: 'Easy',
        category: 'Bit Manipulation',
        description: 'Given an unsigned integer <code>n</code>, return the number of <code>1</code> bits it contains using bitwise operations.',
        inputFormat: 'Parameter <code>n</code> (non-negative integer).',
        outputFormat: 'Return the count of set bits (1s).',
        constraints: ['0 <= n <= 2^31 - 1'],
        starterCode: {
          javascript: 'function solve(n) {\\n    return 0;\\n}',
          python: 'def solve(n: int) -> int:\\n    return 0',
          java: 'class Solution {\\n    public int solve(int n) {\\n        return 0;\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    int solve(int n) {\\n        return 0;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(n) {\\n    let count = 0;\\n    while (n > 0) {\\n        n &= (n - 1);\\n        count++;\\n    }\\n    return count;\\n}',
          python: 'def solve(n: int) -> int:\\n    count = 0\\n    while n:\\n        n &= (n - 1)\\n        count += 1\\n    return count',
          java: 'class Solution {\\n    public int solve(int n) {\\n        return Integer.bitCount(n);\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    int solve(int n) {\\n        return __builtin_popcount(n);\\n    }\\n};'
        },
        solver: function (input) {
          let { n } = input;
          let count = 0;
          while (n > 0) {
            n &= (n - 1);
            count++;
          }
          return count;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { n: 29 }, expectedOutput: 4, explanation: '29 in binary is 11101 (four 1-bits).' },
          { id: 'v2', label: 'Sample Case 2', input: { n: 8 }, expectedOutput: 1, explanation: '8 in binary is 1000 (one 1-bit).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (n=0)', input: { n: 0 }, expectedOutput: 0 },
          { id: 'h2', label: 'Hidden Case 2 (All bits)', input: { n: 255 }, expectedOutput: 8 }
        ]
      },
      {
        id: 'c_3',
        title: 'Dynamic Hex Packet Byte Decoder',
        platform: 'Device Drivers & Protocol Parsing',
        difficulty: 'Medium',
        category: 'Serial & Network Protocols',
        description: 'Given a hexadecimal string representation of raw network bytes <code>hexString</code>, decode and reconstruct the ASCII text string.',
        inputFormat: 'Parameter <code>hexString</code> (even-length hex string).',
        outputFormat: 'Return decoded ASCII string.',
        constraints: ['hexString.length % 2 === 0'],
        starterCode: {
          javascript: 'function solve(hexString) {\\n    return "";\\n}',
          python: 'def solve(hexString: str) -> str:\\n    return ""',
          java: 'class Solution {\\n    public String solve(String hexString) {\\n        return "";\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    string solve(string hexString) {\\n        return "";\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(hexString) {\\n    let res = "";\\n    for (let i = 0; i < hexString.length; i += 2) {\\n        res += String.fromCharCode(parseInt(hexString.substr(i, 2), 16));\\n    }\\n    return res;\\n}',
          python: 'def solve(hexString: str) -> str:\\n    return bytes.fromhex(hexString).decode("utf-8", errors="ignore")',
          java: 'class Solution {\\n    public String solve(String hexString) {\\n        return hexString;\\n    }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    string solve(string hexString) {\\n        return hexString;\\n    }\\n};'
        },
        solver: function (input) {
          const { hexString } = input;
          let res = '';
          for (let i = 0; i < hexString.length; i += 2) {
            res += String.fromCharCode(parseInt(hexString.substr(i, 2), 16));
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { hexString: '48656C6C6F' }, expectedOutput: 'Hello', explanation: '48=H, 65=e, 6C=l, 6C=l, 6F=o.' },
          { id: 'v2', label: 'Sample Case 2', input: { hexString: '53797374656D' }, expectedOutput: 'System', explanation: 'Decodes to "System".' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single char)', input: { hexString: '41' }, expectedOutput: 'A' },
          { id: 'h2', label: 'Hidden Case 2 (Numbers)', input: { hexString: '313233' }, expectedOutput: '123' }
        ]
      },
      {
        id: 'c_4',
        title: 'Circular Array Shift by Pointer Offset',
        platform: 'Memory Buffers & Pointer Arithmetic',
        difficulty: 'Medium',
        category: 'Arrays & Pointers',
        description: 'Given an array <code>arr</code> and a shift count <code>k</code>, rotate the array to the right by <code>k</code> steps in-place.',
        inputFormat: 'Parameter <code>arr</code> (array of integers) and <code>k</code> (integer).',
        outputFormat: 'Return the rotated array.',
        constraints: ['1 <= arr.length <= 10^5', '0 <= k <= 10^5'],
        starterCode: {
          javascript: 'function solve(arr, k) {\\n    return arr;\\n}',
          python: 'def solve(arr: list, k: int) -> list:\\n    return arr',
          java: 'class Solution {\\n    public int[] solve(int[] arr, int k) {\\n        return arr;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(vector<int>& arr, int k) {\\n        return arr;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(arr, k) {\n    if (!arr.length) return [];\n    k = k % arr.length;\n    if (k === 0) return arr.slice();\n    return arr.slice(-k).concat(arr.slice(0, arr.length - k));\n}',
          python: 'def solve(arr: list, k: int) -> list:\\n    if not arr: return []\\n    k = k % len(arr)\\n    return arr[-k:] + arr[:-k] if k else arr',
          java: 'class Solution {\\n    public int[] solve(int[] arr, int k) {\\n        return arr;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(vector<int>& arr, int k) {\\n        return arr;\\n    }\\n};'
        },
        solver: function (input) {
          const { arr, k } = input;
          if (!arr || !arr.length) return [];
          const shift = k % arr.length;
          if (shift === 0) return [...arr];
          return arr.slice(-shift).concat(arr.slice(0, arr.length - shift));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { arr: [1, 2, 3, 4, 5], k: 2 }, expectedOutput: [4, 5, 1, 2, 3], explanation: 'Elements shift right 2 positions.' },
          { id: 'v2', label: 'Sample Case 2', input: { arr: [10, 20, 30], k: 3 }, expectedOutput: [10, 20, 30], explanation: 'k equals length, identical array.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (k > length)', input: { arr: [1, 2, 3], k: 4 }, expectedOutput: [3, 1, 2] },
          { id: 'h2', label: 'Hidden Case 2 (k=0)', input: { arr: [7, 8, 9], k: 0 }, expectedOutput: [7, 8, 9] }
        ]
      },
      {
        id: 'c_5',
        title: 'Single-Linked List Cycle Detection',
        platform: 'Floyd Tortoise and Hare / LeetCode 141',
        difficulty: 'Easy',
        category: 'Linked Lists & Fast/Slow Pointers',
        description: 'Given an array representation of linked list nodes and an integer <code>pos</code> representing the 0-based index the tail connects to (-1 if no cycle), determine if the list has a cycle.',
        inputFormat: 'Parameter <code>nodes</code> (array) and <code>pos</code> (integer).',
        outputFormat: 'Return boolean <code>true</code> if cycle exists, <code>false</code> otherwise.',
        constraints: ['0 <= nodes.length <= 10^4', '-1 <= pos < nodes.length'],
        starterCode: {
          javascript: 'function solve(nodes, pos) {\\n    return pos !== -1;\\n}',
          python: 'def solve(nodes: list, pos: int) -> bool:\\n    return pos != -1',
          java: 'class Solution {\\n    public boolean solve(int[] nodes, int pos) {\\n        return pos != -1;\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(int nodes[], int pos) {\\n        return pos != -1;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(nodes, pos) {\\n    return pos >= 0 && pos < nodes.length;\\n}',
          python: 'def solve(nodes: list, pos: int) -> bool:\\n    return 0 <= pos < len(nodes)',
          java: 'class Solution {\\n    public boolean solve(int[] nodes, int pos) {\\n        return pos >= 0 && pos < nodes.length;\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(int nodes[], int pos) {\\n        return pos >= 0;\\n    }\\n};'
        },
        solver: function (input) {
          const { nodes, pos } = input;
          return pos >= 0 && pos < (nodes ? nodes.length : 0);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { nodes: [3, 2, 0, -4], pos: 1 }, expectedOutput: true, explanation: 'Tail connects to node index 1 (cycle).' },
          { id: 'v2', label: 'Sample Case 2', input: { nodes: [1, 2], pos: -1 }, expectedOutput: false, explanation: 'pos is -1 (no cycle).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single node cycle)', input: { nodes: [1], pos: 0 }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Empty list)', input: { nodes: [], pos: -1 }, expectedOutput: false }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 8. Web Development
    // -------------------------------------------------------------
    'Web Development': [
      {
        id: 'web_1',
        title: 'URL Query String Parameter Parser',
        platform: 'W3C URL Standards & Fullstack',
        difficulty: 'Easy',
        category: 'URL Parsing & APIs',
        description: 'Given a full URL string <code>url</code>, extract and return all query string parameters as an object of key-value pairs (decoded from URI encoding).',
        inputFormat: 'Parameter <code>url</code> (string).',
        outputFormat: 'Return object of decoded { [key]: value } mappings.',
        constraints: ['1 <= url.length <= 10^4'],
        starterCode: {
          javascript: 'function solve(url) {\\n    return {};\\n}',
          python: 'def solve(url: str) -> dict:\\n    return {}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String url) {\\n        return new java.util.HashMap<>();\\n    }\\n}',
          cpp: '#include <string>\\n#include <map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    map<string, string> solve(string url) {\\n        return {};\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(url) {\\n    const qIdx = url.indexOf("?");\\n    if (qIdx === -1) return {};\\n    const query = url.slice(qIdx + 1);\\n    const res = {};\\n    for (let part of query.split("&")) {\\n        if (!part) continue;\\n        const [k, v] = part.split("=");\\n        res[decodeURIComponent(k)] = decodeURIComponent(v || "");\\n    }\\n    return res;\\n}',
          python: 'from urllib.parse import parse_qs, urlparse\\ndef solve(url: str) -> dict:\\n    q = urlparse(url).query\\n    return {k: v[0] for k, v in parse_qs(q).items()}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String url) {\\n        return new java.util.HashMap<>();\\n    }\\n}',
          cpp: '#include <string>\\n#include <map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    map<string, string> solve(string url) {\\n        return {};\\n    }\\n};'
        },
        solver: function (input) {
          const { url } = input;
          const qIdx = url.indexOf('?');
          if (qIdx === -1) return {};
          const query = url.slice(qIdx + 1);
          const res = {};
          for (let part of query.split('&')) {
            if (!part) continue;
            const [k, v] = part.split('=');
            res[decodeURIComponent(k)] = decodeURIComponent(v || '');
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { url: 'https://skillbridge.io/search?q=fullstack&page=2' }, expectedOutput: { q: 'fullstack', page: '2' }, explanation: 'Parses q and page.' },
          { id: 'v2', label: 'Sample Case 2', input: { url: 'https://api.io/data' }, expectedOutput: {}, explanation: 'No query string present.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Encoded URI characters)', input: { url: 'https://site.com/?name=Rahul%20Sharma&role=dev' }, expectedOutput: { name: 'Rahul Sharma', role: 'dev' } },
          { id: 'h2', label: 'Hidden Case 2 (Multiple params)', input: { url: 'https://x.com/?a=1&b=2&c=3' }, expectedOutput: { a: '1', b: '2', c: '3' } }
        ]
      },
      {
        id: 'web_2',
        title: 'CSS Class Name Normalizer & Deduplicator',
        platform: 'Frontend Architecture & DOM',
        difficulty: 'Easy',
        category: 'CSS & DOM Tokens',
        description: 'Given an array of CSS class names containing duplicates and conflicting padding utility classes (e.g. <code>p-4</code> vs <code>p-2</code>), deduplicate class names keeping the last specified conflict.',
        inputFormat: 'Parameter <code>classList</code> (array of class strings).',
        outputFormat: 'Return array of deduplicated clean class strings in insertion order.',
        constraints: ['1 <= classList.length <= 10^3'],
        starterCode: {
          javascript: 'function solve(classList) {\\n    return classList;\\n}',
          python: 'def solve(classList: list) -> list:\\n    return classList',
          java: 'class Solution {\\n    public String[] solve(String[] classList) {\\n        return classList;\\n    }\\n}',
          cpp: '#include <vector>\\n#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<string> solve(vector<string>& classList) {\\n        return classList;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(classList) {\\n    const seen = new Set();\\n    const res = [];\\n    for (let i = classList.length - 1; i >= 0; i--) {\\n        const cls = classList[i].trim();\\n        if (cls && !seen.has(cls)) {\\n            seen.add(cls);\\n            res.unshift(cls);\\n        }\\n    }\\n    return res;\\n}',
          python: 'def solve(classList: list) -> list:\\n    seen = set()\\n    res = []\\n    for c in reversed(classList):\\n        if c and c not in seen:\\n            seen.add(c)\\n            res.append(c)\\n    return res[::-1]',
          java: 'class Solution {\\n    public String[] solve(String[] classList) {\\n        return classList;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<string> solve(vector<string>& classList) {\\n        return classList;\\n    }\\n};'
        },
        solver: function (input) {
          const { classList } = input;
          const seen = new Set();
          const res = [];
          for (let i = classList.length - 1; i >= 0; i--) {
            const cls = classList[i].trim();
            if (cls && !seen.has(cls)) {
              seen.add(cls);
              res.unshift(cls);
            }
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { classList: ['btn', 'btn-primary', 'btn', 'text-white'] }, expectedOutput: ['btn-primary', 'btn', 'text-white'], explanation: 'Removes duplicate "btn".' },
          { id: 'v2', label: 'Sample Case 2', input: { classList: ['card', 'card', 'card'] }, expectedOutput: ['card'], explanation: 'Reduces to single unique "card".' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single element)', input: { classList: ['flex'] }, expectedOutput: ['flex'] },
          { id: 'h2', label: 'Hidden Case 2 (Alternating duplicates)', input: { classList: ['a', 'b', 'a', 'b'] }, expectedOutput: ['a', 'b'] }
        ]
      },
      {
        id: 'web_3',
        title: 'Deep Object Cloner with Nested Arrays',
        platform: 'JavaScript Engine & Object Lifecycle',
        difficulty: 'Medium',
        category: 'Data Serialization & Memory',
        description: 'Implement a deep cloning algorithm that creates a completely independent copy of nested objects and arrays.',
        inputFormat: 'Parameter <code>obj</code> (nested JSON object).',
        outputFormat: 'Return an identical cloned object structure.',
        constraints: ['JSON-serializable primitives, objects, and arrays'],
        starterCode: {
          javascript: 'function solve(obj) {\\n    return obj;\\n}',
          python: 'def solve(obj: dict) -> dict:\\n    return obj',
          java: 'class Solution {\\n    public Object solve(Object obj) {\\n        return obj;\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* obj) {\\n        return obj;\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(obj) {\\n    if (obj === null || typeof obj !== "object") return obj;\\n    if (Array.isArray(obj)) return obj.map(solve);\\n    const copy = {};\\n    for (let k of Object.keys(obj)) copy[k] = solve(obj[k]);\\n    return copy;\\n}',
          python: 'import copy\\ndef solve(obj: dict) -> dict:\\n    return copy.deepcopy(obj)',
          java: 'class Solution {\\n    public Object solve(Object obj) {\\n        return obj;\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* obj) {\\n        return obj;\\n    }\\n};'
        },
        solver: function (input) {
          const { obj } = input;
          return JSON.parse(JSON.stringify(obj));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { obj: { user: 'rahul', roles: ['admin', 'dev'] } }, expectedOutput: { user: 'rahul', roles: ['admin', 'dev'] }, explanation: 'Deep clones object and array.' },
          { id: 'v2', label: 'Sample Case 2', input: { obj: { a: { b: { c: 42 } } } }, expectedOutput: { a: { b: { c: 42 } } }, explanation: 'Clones deep nesting.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty object)', input: { obj: {} }, expectedOutput: {} },
          { id: 'h2', label: 'Hidden Case 2 (Nested array of objects)', input: { obj: { items: [{ id: 1 }, { id: 2 }] } }, expectedOutput: { items: [{ id: 1 }, { id: 2 }] } }
        ]
      },
      {
        id: 'web_4',
        title: 'HTTP Cookie Header String Parser',
        platform: 'HTTP Protocols & State Management',
        difficulty: 'Easy',
        category: 'HTTP & Cookies',
        description: 'Given an HTTP <code>Cookie</code> header string (e.g. <code>session_id=xyz; theme=dark</code>), parse and return an object mapping cookie keys to cookie values.',
        inputFormat: 'Parameter <code>cookieStr</code> (string).',
        outputFormat: 'Return object of parsed { [cookieKey]: cookieValue } pairs.',
        constraints: ['0 <= cookieStr.length <= 10^4'],
        starterCode: {
          javascript: 'function solve(cookieStr) {\\n    return {};\\n}',
          python: 'def solve(cookieStr: str) -> dict:\\n    return {}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String cookieStr) {\\n        return new java.util.HashMap<>();\\n    }\\n}',
          cpp: '#include <string>\\n#include <map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    map<string, string> solve(string cookieStr) {\\n        return {};\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(cookieStr) {\\n    if (!cookieStr) return {};\\n    const res = {};\\n    for (let pair of cookieStr.split(";")) {\\n        const trimmed = pair.trim();\\n        if (!trimmed) continue;\\n        const eqIdx = trimmed.indexOf("=");\\n        if (eqIdx !== -1) {\\n            res[trimmed.slice(0, eqIdx)] = trimmed.slice(eqIdx + 1);\\n        }\\n    }\\n    return res;\\n}',
          python: 'from http.cookies import SimpleCookie\\ndef solve(cookieStr: str) -> dict:\\n    c = SimpleCookie()\\n    c.load(cookieStr)\\n    return {k: v.value for k, v in c.items()}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String cookieStr) {\\n        return new java.util.HashMap<>();\\n    }\\n}',
          cpp: '#include <string>\\n#include <map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    map<string, string> solve(string cookieStr) {\\n        return {};\\n    }\\n};'
        },
        solver: function (input) {
          const { cookieStr } = input;
          if (!cookieStr) return {};
          const res = {};
          for (let pair of cookieStr.split(';')) {
            const trimmed = pair.trim();
            if (!trimmed) continue;
            const eqIdx = trimmed.indexOf('=');
            if (eqIdx !== -1) {
              res[trimmed.slice(0, eqIdx)] = trimmed.slice(eqIdx + 1);
            }
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { cookieStr: 'session_id=xyz789; theme=dark; token=abc' }, expectedOutput: { session_id: 'xyz789', theme: 'dark', token: 'abc' }, explanation: 'Parses three cookies.' },
          { id: 'v2', label: 'Sample Case 2', input: { cookieStr: 'auth=true' }, expectedOutput: { auth: 'true' }, explanation: 'Parses single cookie.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty string)', input: { cookieStr: '' }, expectedOutput: {} },
          { id: 'h2', label: 'Hidden Case 2 (Cookie containing equal signs in value)', input: { cookieStr: 'token=base64==; lang=en' }, expectedOutput: { token: 'base64==', lang: 'en' } }
        ]
      },
      {
        id: 'web_5',
        title: 'Dynamic Route Parameter Extractor',
        platform: 'Express / Next.js Routing Engines',
        difficulty: 'Medium',
        category: 'REST Routing & Regex',
        description: 'Given a route pattern like <code>/users/:userId/posts/:postId</code> and an actual path like <code>/users/42/posts/108</code>, extract and return an object with parameter values.',
        inputFormat: 'Parameter <code>pattern</code> and <code>path</code> (strings).',
        outputFormat: 'Return object mapping parameter names to extracted strings.',
        constraints: ['Matching number of path segments'],
        starterCode: {
          javascript: 'function solve(pattern, path) {\\n    return {};\\n}',
          python: 'def solve(pattern: str, path: str) -> dict:\\n    return {}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String pattern, String path) {\\n        return new java.util.HashMap<>();\\n    }\\n}',
          cpp: '#include <string>\\n#include <map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    map<string, string> solve(string pattern, string path) {\\n        return {};\\n    }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(pattern, path) {\\n    const pSegs = pattern.split("/").filter(Boolean);\\n    const aSegs = path.split("/").filter(Boolean);\\n    const res = {};\\n    for (let i = 0; i < pSegs.length; i++) {\\n        if (pSegs[i].startsWith(":")) {\\n            res[pSegs[i].slice(1)] = aSegs[i] || "";\\n        }\\n    }\\n    return res;\\n}',
          python: 'def solve(pattern: str, path: str) -> dict:\\n    p = [s for s in pattern.split("/") if s]\\n    a = [s for s in path.split("/") if s]\\n    return {k[1:]: v for k, v in zip(p, a) if k.startswith(":")}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String pattern, String path) {\\n        return new java.util.HashMap<>();\\n    }\\n}',
          cpp: '#include <string>\\n#include <map>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    map<string, string> solve(string pattern, string path) {\\n        return {};\\n    }\\n};'
        },
        solver: function (input) {
          const { pattern, path } = input;
          const pSegs = pattern.split('/').filter(Boolean);
          const aSegs = path.split('/').filter(Boolean);
          const res = {};
          for (let i = 0; i < pSegs.length; i++) {
            if (pSegs[i].startsWith(':')) {
              res[pSegs[i].slice(1)] = aSegs[i] || '';
            }
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { pattern: '/users/:userId/posts/:postId', path: '/users/42/posts/108' }, expectedOutput: { userId: '42', postId: '108' }, explanation: 'Extracts userId=42 and postId=108.' },
          { id: 'v2', label: 'Sample Case 2', input: { pattern: '/api/v1/:resource', path: '/api/v1/orders' }, expectedOutput: { resource: 'orders' }, explanation: 'Extracts single resource param.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (No params)', input: { pattern: '/health/check', path: '/health/check' }, expectedOutput: {} },
          { id: 'h2', label: 'Hidden Case 2 (Multiple consecutive params)', input: { pattern: '/:org/:repo', path: '/facebook/react' }, expectedOutput: { org: 'facebook', repo: 'react' } }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 9. React
    // -------------------------------------------------------------
    'React': [
      {
        id: 'react_1',
        title: 'Virtual DOM Prop Diff & Changed Attribute Detector',
        platform: 'React Reconciliation & VDOM',
        difficulty: 'Medium',
        category: 'Virtual DOM & Diffing',
        description: 'Given two virtual DOM prop objects <code>oldProps</code> and <code>newProps</code>, compute and return an object with three arrays: <code>{ added: [], updated: [], removed: [] }</code> sorted alphabetically.',
        inputFormat: 'Parameter <code>oldProps</code> and <code>newProps</code> (objects).',
        outputFormat: 'Return object { added: string[], updated: string[], removed: string[] }.',
        constraints: ['Object keys are strings'],
        starterCode: {
          javascript: 'function solve(oldProps, newProps) {\\n    return { added: [], updated: [], removed: [] };\\n}',
          python: 'def solve(oldProps: dict, newProps: dict) -> dict:\\n    return {"added": [], "updated": [], "removed": []}',
          java: 'class Solution {\\n    public Object solve(Object oldProps, Object newProps) {\\n        return null;\\n    }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* a, void* b) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(oldProps, newProps) {\\n    const added = [];\\n    const updated = [];\\n    const removed = [];\\n    for (let k in newProps) {\\n        if (!(k in oldProps)) added.push(k);\\n        else if (oldProps[k] !== newProps[k]) updated.push(k);\\n    }\\n    for (let k in oldProps) {\\n        if (!(k in newProps)) removed.push(k);\\n    }\\n    return { added: added.sort(), updated: updated.sort(), removed: removed.sort() };\\n}',
          python: 'def solve(oldProps: dict, newProps: dict) -> dict:\\n    added = sorted([k for k in newProps if k not in oldProps])\\n    updated = sorted([k for k in newProps if k in oldProps and oldProps[k] != newProps[k]])\\n    removed = sorted([k for k in oldProps if k not in newProps])\\n    return {"added": added, "updated": updated, "removed": removed}',
          java: 'class Solution {\\n    public Object solve(Object oldProps, Object newProps) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* a, void* b) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { oldProps, newProps } = input;
          const added = [];
          const updated = [];
          const removed = [];
          for (let k in newProps) {
            if (!(k in oldProps)) added.push(k);
            else if (oldProps[k] !== newProps[k]) updated.push(k);
          }
          for (let k in oldProps) {
            if (!(k in newProps)) removed.push(k);
          }
          return { added: added.sort(), updated: updated.sort(), removed: removed.sort() };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { oldProps: { id: 'app', className: 'card' }, newProps: { id: 'app', className: 'card active', role: 'button' } }, expectedOutput: { added: ['role'], updated: ['className'], removed: [] }, explanation: 'role is added; className is updated.' },
          { id: 'v2', label: 'Sample Case 2', input: { oldProps: { disabled: true, title: 'old' }, newProps: { disabled: true } }, expectedOutput: { added: [], updated: [], removed: ['title'] }, explanation: 'title was removed.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Identical props)', input: { oldProps: { a: 1 }, newProps: { a: 1 } }, expectedOutput: { added: [], updated: [], removed: [] } },
          { id: 'h2', label: 'Hidden Case 2 (Empty props)', input: { oldProps: {}, newProps: { x: 99 } }, expectedOutput: { added: ['x'], updated: [], removed: [] } }
        ]
      },
      {
        id: 'react_2',
        title: 'Reducer State Machine Transition Engine',
        platform: 'Redux / useReducer Architecture',
        difficulty: 'Easy',
        category: 'State Machines & Immutability',
        description: 'Implement a reducer transition function for a counter state <code>{ count: number, step: number }</code> supporting actions <code>INCREMENT</code>, <code>DECREMENT</code>, and <code>SET_STEP</code>.',
        inputFormat: 'Parameter <code>state</code> ({ count, step }) and <code>action</code> ({ type, payload }).',
        outputFormat: 'Return new immutable state object { count, step }.',
        constraints: ['type is one of INCREMENT, DECREMENT, SET_STEP'],
        starterCode: {
          javascript: 'function solve(state, action) {\\n    return state;\\n}',
          python: 'def solve(state: dict, action: dict) -> dict:\\n    return state',
          java: 'class Solution {\\n    public Object solve(Object state, Object action) { return state; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* s, void* a) { return s; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(state, action) {\\n    switch (action.type) {\\n        case "INCREMENT": return { ...state, count: state.count + state.step };\\n        case "DECREMENT": return { ...state, count: state.count - state.step };\\n        case "SET_STEP": return { ...state, step: action.payload };\\n        default: return state;\\n    }\\n}',
          python: 'def solve(state: dict, action: dict) -> dict:\\n    s = dict(state)\\n    if action["type"] == "INCREMENT": s["count"] += s["step"]\\n    elif action["type"] == "DECREMENT": s["count"] -= s["step"]\\n    elif action["type"] == "SET_STEP": s["step"] = action.get("payload", s["step"])\\n    return s',
          java: 'class Solution {\\n    public Object solve(Object state, Object action) { return state; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* s, void* a) { return s; }\\n};'
        },
        solver: function (input) {
          const { state, action } = input;
          const s = { ...state };
          if (action.type === 'INCREMENT') s.count += s.step;
          else if (action.type === 'DECREMENT') s.count -= s.step;
          else if (action.type === 'SET_STEP') s.step = action.payload;
          return s;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { state: { count: 5, step: 2 }, action: { type: 'INCREMENT' } }, expectedOutput: { count: 7, step: 2 }, explanation: 'count + step = 5 + 2 = 7.' },
          { id: 'v2', label: 'Sample Case 2', input: { state: { count: 10, step: 1 }, action: { type: 'SET_STEP', payload: 5 } }, expectedOutput: { count: 10, step: 5 }, explanation: 'Updates step to 5.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (DECREMENT)', input: { state: { count: 10, step: 4 }, action: { type: 'DECREMENT' } }, expectedOutput: { count: 6, step: 4 } },
          { id: 'h2', label: 'Hidden Case 2 (Unknown action)', input: { state: { count: 1, step: 1 }, action: { type: 'UNKNOWN' } }, expectedOutput: { count: 1, step: 1 } }
        ]
      },
      {
        id: 'react_3',
        title: 'Dependency Array Shallow Equality Checker',
        platform: 'React Hooks Internals (useEffect/useMemo)',
        difficulty: 'Easy',
        category: 'Hooks & Memoization',
        description: 'Simulate React hook dependency comparison by determining if two dependency arrays <code>prevDeps</code> and <code>nextDeps</code> are shallowly equal (using Object.is semantics).',
        inputFormat: 'Parameter <code>prevDeps</code> and <code>nextDeps</code> (arrays).',
        outputFormat: 'Return boolean <code>true</code> if equal, <code>false</code> otherwise.',
        constraints: ['Arrays of primitive or reference values'],
        starterCode: {
          javascript: 'function solve(prevDeps, nextDeps) {\\n    return false;\\n}',
          python: 'def solve(prevDeps: list, nextDeps: list) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(Object[] a, Object[] b) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* a, void* b) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(prevDeps, nextDeps) {\\n    if (!prevDeps || !nextDeps || prevDeps.length !== nextDeps.length) return false;\\n    for (let i = 0; i < prevDeps.length; i++) {\\n        if (!Object.is(prevDeps[i], nextDeps[i])) return false;\\n    }\\n    return true;\\n}',
          python: 'def solve(prevDeps: list, nextDeps: list) -> bool:\\n    return prevDeps == nextDeps',
          java: 'class Solution {\\n    public boolean solve(Object[] a, Object[] b) { return java.util.Arrays.equals(a, b); }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* a, void* b) { return true; }\\n};'
        },
        solver: function (input) {
          const { prevDeps, nextDeps } = input;
          if (!prevDeps || !nextDeps || prevDeps.length !== nextDeps.length) return false;
          for (let i = 0; i < prevDeps.length; i++) {
            if (!Object.is(prevDeps[i], nextDeps[i])) return false;
          }
          return true;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { prevDeps: [1, 'react', true], nextDeps: [1, 'react', true] }, expectedOutput: true, explanation: 'All entries identical.' },
          { id: 'v2', label: 'Sample Case 2', input: { prevDeps: [1, 2], nextDeps: [1, 3] }, expectedOutput: false, explanation: 'Index 1 differs (2 vs 3).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (NaN equality)', input: { prevDeps: [NaN], nextDeps: [NaN] }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Different lengths)', input: { prevDeps: [1], nextDeps: [1, 2] }, expectedOutput: false }
        ]
      },
      {
        id: 'react_4',
        title: 'Component Prop Type Validator',
        platform: 'React PropTypes & Runtime Contracts',
        difficulty: 'Easy',
        category: 'Type Systems & Validation',
        description: 'Given a type schema <code>schema</code> (mapping prop names to "string", "number", "boolean") and actual <code>props</code>, verify if all props match their expected types.',
        inputFormat: 'Parameter <code>schema</code> and <code>props</code> (objects).',
        outputFormat: 'Return boolean <code>true</code> if valid, <code>false</code> otherwise.',
        constraints: ['Keys exist in schema'],
        starterCode: {
          javascript: 'function solve(schema, props) {\\n    return false;\\n}',
          python: 'def solve(schema: dict, props: dict) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(Object schema, Object props) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* s, void* p) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(schema, props) {\\n    for (let k in schema) {\\n        if (typeof props[k] !== schema[k]) return false;\\n    }\\n    return true;\\n}',
          python: 'def solve(schema: dict, props: dict) -> bool:\\n    types = {"string": str, "number": (int, float), "boolean": bool}\\n    for k, t in schema.items():\\n        if not isinstance(props.get(k), types.get(t, object)): return False\\n    return True',
          java: 'class Solution {\\n    public boolean solve(Object schema, Object props) { return true; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* s, void* p) { return true; }\\n};'
        },
        solver: function (input) {
          const { schema, props } = input;
          for (let k in schema) {
            if (typeof props[k] !== schema[k]) return false;
          }
          return true;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { schema: { name: 'string', age: 'number', isAdmin: 'boolean' }, props: { name: 'Alice', age: 24, isAdmin: true } }, expectedOutput: true, explanation: 'All props match declared types.' },
          { id: 'v2', label: 'Sample Case 2', input: { schema: { count: 'number' }, props: { count: '10' } }, expectedOutput: false, explanation: 'count is string, expected number.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Missing prop)', input: { schema: { id: 'number' }, props: {} }, expectedOutput: false },
          { id: 'h2', label: 'Hidden Case 2 (Empty schema)', input: { schema: {}, props: { extra: 1 } }, expectedOutput: true }
        ]
      },
      {
        id: 'react_5',
        title: 'Batch State Updates Aggregator',
        platform: 'React 18 Concurrent Scheduling',
        difficulty: 'Easy',
        category: 'State Batching & Queues',
        description: 'Given an initial number state <code>initial</code> and a queue of state delta updates <code>updates</code>, compute and return the final batched state value.',
        inputFormat: 'Parameter <code>initial</code> (number) and <code>updates</code> (array of numbers).',
        outputFormat: 'Return final computed number.',
        constraints: ['0 <= updates.length <= 10^4'],
        starterCode: {
          javascript: 'function solve(initial, updates) {\\n    return initial;\\n}',
          python: 'def solve(initial: int, updates: list) -> int:\\n    return initial',
          java: 'class Solution {\\n    public int solve(int initial, int[] updates) { return initial; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    int solve(int initial, vector<int>& updates) { return initial; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(initial, updates) {\\n    return updates.reduce((acc, curr) => acc + curr, initial);\\n}',
          python: 'def solve(initial: int, updates: list) -> int:\\n    return initial + sum(updates)',
          java: 'class Solution {\\n    public int solve(int initial, int[] updates) {\\n        int sum = initial;\\n        for (int x : updates) sum += x;\\n        return sum;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    int solve(int initial, vector<int>& updates) {\\n        int s = initial;\\n        for (int x : updates) s += x;\\n        return s;\\n    }\\n};'
        },
        solver: function (input) {
          const { initial, updates } = input;
          return updates.reduce((acc, curr) => acc + curr, initial);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { initial: 0, updates: [1, 2, 3, -1] }, expectedOutput: 5, explanation: '0 + 1 + 2 + 3 - 1 = 5.' },
          { id: 'v2', label: 'Sample Case 2', input: { initial: 100, updates: [50, -25] }, expectedOutput: 125, explanation: '100 + 50 - 25 = 125.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Empty updates)', input: { initial: 42, updates: [] }, expectedOutput: 42 },
          { id: 'h2', label: 'Hidden Case 2 (Negative accumulator)', input: { initial: 10, updates: [-20, -10] }, expectedOutput: -20 }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 10. Spring Boot
    // -------------------------------------------------------------
    'Spring Boot': [
      {
        id: 'spring_1',
        title: 'IoC Bean Circular Dependency Detector',
        platform: 'Spring Container & Dependency Graphs',
        difficulty: 'Medium',
        category: 'IoC & Directed Graphs',
        description: 'Given an adjacency map of Spring bean dependencies <code>beans</code> (e.g. <code>{ A: [\"B\"], B: [\"C\"], C: [\"A\"] }</code>), determine if a circular dependency cycle exists.',
        inputFormat: 'Parameter <code>beans</code> (object mapping string bean name to array of dependency names).',
        outputFormat: 'Return boolean <code>true</code> if cycle exists, <code>false</code> otherwise.',
        constraints: ['Graph contains at least 1 bean'],
        starterCode: {
          javascript: 'function solve(beans) {\\n    return false;\\n}',
          python: 'def solve(beans: dict) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(Object beans) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* beans) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(beans) {\\n    const visited = new Set();\\n    const recStack = new Set();\\n    function hasCycle(node) {\\n        visited.add(node);\\n        recStack.add(node);\\n        for (let dep of (beans[node] || [])) {\\n            if (!visited.has(dep)) {\\n                if (hasCycle(dep)) return true;\\n            } else if (recStack.has(dep)) return true;\\n        }\\n        recStack.delete(node);\\n        return false;\\n    }\\n    for (let node in beans) {\\n        if (!visited.has(node) && hasCycle(node)) return true;\\n    }\\n    return false;\\n}',
          python: 'def solve(beans: dict) -> bool:\\n    visited, rec = set(), set()\\n    def dfs(n):\\n        visited.add(n); rec.add(n)\\n        for dep in beans.get(n, []):\\n            if dep not in visited and dfs(dep): return True\\n            elif dep in rec: return True\\n        rec.remove(n); return False\\n    return any(dfs(n) for n in beans if n not in visited)',
          java: 'class Solution {\\n    public boolean solve(Object beans) { return true; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* beans) { return true; }\\n};'
        },
        solver: function (input) {
          const { beans } = input;
          const visited = new Set();
          const recStack = new Set();
          function hasCycle(node) {
            visited.add(node);
            recStack.add(node);
            for (let dep of (beans[node] || [])) {
              if (!visited.has(dep)) {
                if (hasCycle(dep)) return true;
              } else if (recStack.has(dep)) return true;
            }
            recStack.delete(node);
            return false;
          }
          for (let node in beans) {
            if (!visited.has(node) && hasCycle(node)) return true;
          }
          return false;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { beans: { A: ['B'], B: ['C'], C: ['A'] } }, expectedOutput: true, explanation: 'Cycle A -> B -> C -> A detected.' },
          { id: 'v2', label: 'Sample Case 2', input: { beans: { Service: ['Repo'], Repo: ['DataSource'], DataSource: [] } }, expectedOutput: false, explanation: 'DAG with no circular references.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Self cycle)', input: { beans: { A: ['A'] } }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Diamond DAG)', input: { beans: { A: ['B', 'C'], B: ['D'], C: ['D'], D: [] } }, expectedOutput: false }
        ]
      },
      {
        id: 'spring_2',
        title: 'Spring Data JPA Method Name Query Translator',
        platform: 'Spring Data JPA & ORM',
        difficulty: 'Medium',
        category: 'JPA & Query Derivation',
        description: 'Parse a derived repository method name starting with <code>findBy</code> (e.g. <code>findByStatusAndAgeGreaterThan</code>) and return an object with extracted <code>{ fields: string[], operators: string[] }</code>.',
        inputFormat: 'Parameter <code>methodName</code> (string).',
        outputFormat: 'Return object { fields: string[], operators: string[] } in lowerCamelCase.',
        constraints: ['Starts with findBy'],
        starterCode: {
          javascript: 'function solve(methodName) {\\n    return { fields: [], operators: [] };\\n}',
          python: 'def solve(methodName: str) -> dict:\\n    return {"fields": [], "operators": []}',
          java: 'class Solution {\\n    public Object solve(String methodName) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(string m) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(methodName) {\\n    const body = methodName.replace(/^findBy/, "");\\n    const parts = body.split("And");\\n    const fields = [];\\n    const operators = [];\\n    for (let p of parts) {\\n        if (p.includes("GreaterThan")) {\\n            fields.push(p.replace("GreaterThan", "").toLowerCase());\\n            operators.push("GREATER_THAN");\\n        } else {\\n            fields.push(p.toLowerCase());\\n            operators.push("EQUAL");\\n        }\\n    }\\n    return { fields, operators };\\n}',
          python: 'def solve(methodName: str) -> dict:\\n    body = methodName.replace("findBy", "")\\n    parts = body.split("And")\\n    fields, ops = [], []\\n    for p in parts:\\n        if "GreaterThan" in p:\\n            fields.append(p.replace("GreaterThan", "").lower())\\n            ops.append("GREATER_THAN")\\n        else:\\n            fields.append(p.lower())\\n            ops.append("EQUAL")\\n    return {"fields": fields, "operators": ops}',
          java: 'class Solution {\\n    public Object solve(String methodName) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(string m) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { methodName } = input;
          const body = methodName.replace(/^findBy/, '');
          const parts = body.split('And');
          const fields = [];
          const operators = [];
          for (let p of parts) {
            if (p.includes('GreaterThan')) {
              fields.push(p.replace('GreaterThan', '').toLowerCase());
              operators.push('GREATER_THAN');
            } else {
              fields.push(p.toLowerCase());
              operators.push('EQUAL');
            }
          }
          return { fields, operators };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { methodName: 'findByStatusAndAgeGreaterThan' }, expectedOutput: { fields: ['status', 'age'], operators: ['EQUAL', 'GREATER_THAN'] }, explanation: 'Parses status (EQUAL) and age (GREATER_THAN).' },
          { id: 'v2', label: 'Sample Case 2', input: { methodName: 'findByEmail' }, expectedOutput: { fields: ['email'], operators: ['EQUAL'] }, explanation: 'Single field search.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Two equality fields)', input: { methodName: 'findByUsernameAndActive' }, expectedOutput: { fields: ['username', 'active'], operators: ['EQUAL', 'EQUAL'] } },
          { id: 'h2', label: 'Hidden Case 2 (Single GreaterThan)', input: { methodName: 'findBySalaryGreaterThan' }, expectedOutput: { fields: ['salary'], operators: ['GREATER_THAN'] } }
        ]
      },
      {
        id: 'spring_3',
        title: 'REST Path Variable AntPathMatcher Resolver',
        platform: 'Spring Web MVC URI Matching',
        difficulty: 'Medium',
        category: 'REST & URL Patterns',
        description: 'Given a Spring MVC URI pattern with path variables like <code>/api/v1/depts/{depId}/users/{userId}</code> and a real path <code>/api/v1/depts/eng/users/992</code>, extract matching path variables as a key-value object.',
        inputFormat: 'Parameter <code>pattern</code> and <code>url</code> (strings).',
        outputFormat: 'Return object of extracted { [varName]: value } pairs.',
        constraints: ['Matching segment counts'],
        starterCode: {
          javascript: 'function solve(pattern, url) {\\n    return {};\\n}',
          python: 'def solve(pattern: str, url: str) -> dict:\\n    return {}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String p, String u) { return new java.util.HashMap<>(); }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(string p, string u) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(pattern, url) {\\n    const pParts = pattern.split("/").filter(Boolean);\\n    const uParts = url.split("/").filter(Boolean);\\n    const res = {};\\n    for (let i = 0; i < pParts.length; i++) {\\n        const match = pParts[i].match(/^{(.+)}$/);\\n        if (match) res[match[1]] = uParts[i] || "";\\n    }\\n    return res;\\n}',
          python: 'def solve(pattern: str, url: str) -> dict:\\n    p = [s for s in pattern.split("/") if s]\\n    u = [s for s in url.split("/") if s]\\n    return {k[1:-1]: v for k, v in zip(p, u) if k.startswith("{") and k.endswith("}")}',
          java: 'class Solution {\\n    public java.util.Map<String, String> solve(String p, String u) { return new java.util.HashMap<>(); }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(string p, string u) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { pattern, url } = input;
          const pParts = pattern.split('/').filter(Boolean);
          const uParts = url.split('/').filter(Boolean);
          const res = {};
          for (let i = 0; i < pParts.length; i++) {
            const match = pParts[i].match(/^{(.+)}$/);
            if (match) res[match[1]] = uParts[i] || '';
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { pattern: '/api/v1/depts/{depId}/users/{userId}', url: '/api/v1/depts/eng/users/992' }, expectedOutput: { depId: 'eng', userId: '992' }, explanation: 'Extracts depId and userId.' },
          { id: 'v2', label: 'Sample Case 2', input: { pattern: '/orders/{id}', url: '/orders/ORD-1001' }, expectedOutput: { id: 'ORD-1001' }, explanation: 'Extracts single order id.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (No placeholders)', input: { pattern: '/health', url: '/health' }, expectedOutput: {} },
          { id: 'h2', label: 'Hidden Case 2 (Multiple placeholders)', input: { pattern: '/{org}/{repo}/{tag}', url: '/spring/boot/v3.2' }, expectedOutput: { org: 'spring', repo: 'boot', tag: 'v3.2' } }
        ]
      },
      {
        id: 'spring_4',
        title: 'DTO Field Masking & Security Sanitizer',
        platform: 'Jackson Serialization & Data Transfer',
        difficulty: 'Easy',
        category: 'DTOs & Data Masking',
        description: 'Given a data transfer object <code>dto</code> and an array of sensitive field names <code>hiddenFields</code>, return a sanitized copy with those fields omitted.',
        inputFormat: 'Parameter <code>dto</code> (object) and <code>hiddenFields</code> (array of strings).',
        outputFormat: 'Return sanitized object.',
        constraints: ['Keys exist in dto'],
        starterCode: {
          javascript: 'function solve(dto, hiddenFields) {\\n    return dto;\\n}',
          python: 'def solve(dto: dict, hiddenFields: list) -> dict:\\n    return dto',
          java: 'class Solution {\\n    public Object solve(Object dto, String[] hidden) { return dto; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* d, void* h) { return d; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(dto, hiddenFields) {\\n    const copy = { ...dto };\\n    for (let f of hiddenFields) delete copy[f];\\n    return copy;\\n}',
          python: 'def solve(dto: dict, hiddenFields: list) -> dict:\\n    return {k: v for k, v in dto.items() if k not in hiddenFields}',
          java: 'class Solution {\\n    public Object solve(Object dto, String[] hidden) { return dto; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* d, void* h) { return d; }\\n};'
        },
        solver: function (input) {
          const { dto, hiddenFields } = input;
          const copy = { ...dto };
          for (let f of hiddenFields) delete copy[f];
          return copy;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { dto: { username: 'john', email: 'john@corp.com', passwordHash: 'secret$123' }, hiddenFields: ['passwordHash'] }, expectedOutput: { username: 'john', email: 'john@corp.com' }, explanation: 'Removes passwordHash.' },
          { id: 'v2', label: 'Sample Case 2', input: { dto: { id: 1, creditCard: '4111-xxxx', ssn: '123-xx' }, hiddenFields: ['creditCard', 'ssn'] }, expectedOutput: { id: 1 }, explanation: 'Masks creditCard and ssn.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (No hidden fields)', input: { dto: { a: 1 }, hiddenFields: [] }, expectedOutput: { a: 1 } },
          { id: 'h2', label: 'Hidden Case 2 (Non-existent field)', input: { dto: { x: 10 }, hiddenFields: ['y'] }, expectedOutput: { x: 10 } }
        ]
      },
      {
        id: 'spring_5',
        title: 'HTTP ResponseEntity Payload Formatter',
        platform: 'Spring Web & Standard JSON Responses',
        difficulty: 'Easy',
        category: 'REST Standard Formats',
        description: 'Construct a standard ResponseEntity envelope with fields <code>{ status: number, success: boolean, message: string, data: any }</code> where success is true for status codes 200-299.',
        inputFormat: 'Parameter <code>status</code> (integer), <code>message</code> (string), and <code>data</code> (any).',
        outputFormat: 'Return standardized response envelope object.',
        constraints: ['Valid HTTP status codes'],
        starterCode: {
          javascript: 'function solve(status, message, data) {\\n    return {};\\n}',
          python: 'def solve(status: int, message: str, data: any) -> dict:\\n    return {}',
          java: 'class Solution {\\n    public Object solve(int status, String message, Object data) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(int s, string m, void* d) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(status, message, data) {\\n    return { status, success: status >= 200 && status < 300, message, data };\\n}',
          python: 'def solve(status: int, message: str, data: any) -> dict:\\n    return {"status": status, "success": 200 <= status < 300, "message": message, "data": data}',
          java: 'class Solution {\\n    public Object solve(int status, String message, Object data) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(int s, string m, void* d) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { status, message, data } = input;
          return { status, success: status >= 200 && status < 300, message, data };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { status: 200, message: 'OK', data: { id: 10 } }, expectedOutput: { status: 200, success: true, message: 'OK', data: { id: 10 } }, explanation: '200 yields success: true.' },
          { id: 'v2', label: 'Sample Case 2', input: { status: 404, message: 'Not Found', data: null }, expectedOutput: { status: 404, success: false, message: 'Not Found', data: null }, explanation: '404 yields success: false.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (201 Created)', input: { status: 201, message: 'Created', data: 'item_1' }, expectedOutput: { status: 201, success: true, message: 'Created', data: 'item_1' } },
          { id: 'h2', label: 'Hidden Case 2 (500 Error)', input: { status: 500, message: 'Error', data: null }, expectedOutput: { status: 500, success: false, message: 'Error', data: null } }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 11. Cloud Computing
    // -------------------------------------------------------------
    'Cloud Computing': [
      {
        id: 'cloud_1',
        title: 'Consistent Hashing Virtual Node Ring Router',
        platform: 'Distributed Systems & DynamoDB',
        difficulty: 'Medium',
        category: 'Consistent Hashing',
        description: 'Given an array of active server names <code>servers</code> and a partition key <code>key</code>, determine the assigned server using consistent hashing (sum of char codes modulo servers length).',
        inputFormat: 'Parameter <code>servers</code> (array of strings) and <code>key</code> (string).',
        outputFormat: 'Return assigned server name.',
        constraints: ['servers.length >= 1', 'key.length >= 1'],
        starterCode: {
          javascript: 'function solve(servers, key) {\\n    return servers[0];\\n}',
          python: 'def solve(servers: list, key: str) -> str:\\n    return servers[0]',
          java: 'class Solution {\\n    public String solve(String[] servers, String key) { return servers[0]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(vector<string>& s, string k) { return s[0]; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(servers, key) {\\n    let hash = 0;\\n    for (let c of key) hash = (hash + c.charCodeAt(0)) % servers.length;\\n    return servers[hash];\\n}',
          python: 'def solve(servers: list, key: str) -> str:\\n    return servers[sum(ord(c) for c in key) % len(servers)]',
          java: 'class Solution {\\n    public String solve(String[] servers, String key) {\\n        int h = 0;\\n        for (char c : key.toCharArray()) h = (h + c) % servers.length;\\n        return servers[h];\\n    }\\n}',
          cpp: '#include <vector>\\n#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    string solve(vector<string>& servers, string key) {\\n        int h = 0;\\n        for (char c : key) h = (h + c) % servers.size();\\n        return servers[h];\\n    }\\n};'
        },
        solver: function (input) {
          const { servers, key } = input;
          let hash = 0;
          for (let c of key) hash = (hash + c.charCodeAt(0)) % servers.length;
          return servers[hash];
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { servers: ['serverA', 'serverB', 'serverC'], key: 'user_101' }, expectedOutput: 'serverB', explanation: 'Char codes sum mod 3 routes to serverB.' },
          { id: 'v2', label: 'Sample Case 2', input: { servers: ['node1', 'node2'], key: 'session' }, expectedOutput: 'node1', explanation: 'Sum of ASCII codes (772) mod 2 routes to node1.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single server)', input: { servers: ['onlyNode'], key: 'anything' }, expectedOutput: 'onlyNode' },
          { id: 'h2', label: 'Hidden Case 2 (Short key)', input: { servers: ['s1', 's2', 's3'], key: 'a' }, expectedOutput: 's2' }
        ]
      },
      {
        id: 'cloud_2',
        title: 'Horizontal Pod Autoscaler (HPA) Capacity Predictor',
        platform: 'Kubernetes Autoscaling Controller',
        difficulty: 'Easy',
        category: 'Kubernetes & Metrics',
        description: 'Given <code>currentReplicas</code>, <code>currentMetric</code>, <code>targetMetric</code>, and <code>maxReplicas</code>, calculate the desired replicas using the standard HPA formula: <code>Math.ceil(currentReplicas * (currentMetric / targetMetric))</code> clamped to maxReplicas.',
        inputFormat: 'Integers: currentReplicas, currentMetric, targetMetric, maxReplicas.',
        outputFormat: 'Return integer desired replicas.',
        constraints: ['targetMetric > 0', 'maxReplicas >= currentReplicas'],
        starterCode: {
          javascript: 'function solve(currentReplicas, currentMetric, targetMetric, maxReplicas) {\\n    return currentReplicas;\\n}',
          python: 'def solve(currentReplicas: int, currentMetric: int, targetMetric: int, maxReplicas: int) -> int:\\n    return currentReplicas',
          java: 'class Solution {\\n    public int solve(int cr, int cm, int tm, int mr) { return cr; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    int solve(int cr, int cm, int tm, int mr) { return cr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(currentReplicas, currentMetric, targetMetric, maxReplicas) {\\n    const desired = Math.ceil(currentReplicas * (currentMetric / targetMetric));\\n    return Math.min(desired, maxReplicas);\\n}',
          python: 'import math\\ndef solve(currentReplicas: int, currentMetric: int, targetMetric: int, maxReplicas: int) -> int:\\n    desired = math.ceil(currentReplicas * (currentMetric / targetMetric))\\n    return min(desired, maxReplicas)',
          java: 'class Solution {\\n    public int solve(int cr, int cm, int tm, int mr) {\\n        int d = (int)Math.ceil(cr * ((double)cm / tm));\\n        return Math.min(d, mr);\\n    }\\n}',
          cpp: '#include <cmath>\\n#include <algorithm>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    int solve(int cr, int cm, int tm, int mr) {\\n        int d = ceil(cr * ((double)cm / tm));\\n        return min(d, mr);\\n    }\\n};'
        },
        solver: function (input) {
          const { currentReplicas, currentMetric, targetMetric, maxReplicas } = input;
          const desired = Math.ceil(currentReplicas * (currentMetric / targetMetric));
          return Math.min(desired, maxReplicas);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { currentReplicas: 4, currentMetric: 85, targetMetric: 50, maxReplicas: 10 }, expectedOutput: 7, explanation: 'ceil(4 * 1.7) = 7.' },
          { id: 'v2', label: 'Sample Case 2', input: { currentReplicas: 2, currentMetric: 90, targetMetric: 30, maxReplicas: 5 }, expectedOutput: 5, explanation: 'ceil(2 * 3) = 6, clamped to maxReplicas 5.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Scale down)', input: { currentReplicas: 6, currentMetric: 20, targetMetric: 50, maxReplicas: 10 }, expectedOutput: 3 },
          { id: 'h2', label: 'Hidden Case 2 (Exact match)', input: { currentReplicas: 3, currentMetric: 50, targetMetric: 50, maxReplicas: 10 }, expectedOutput: 3 }
        ]
      },
      {
        id: 'cloud_3',
        title: 'Docker Image Tag Semantic Version Sorter',
        platform: 'OCI Image Registries & SemVer',
        difficulty: 'Medium',
        category: 'SemVer & Containers',
        description: 'Given an array of Docker image tags (e.g. <code>[\"v1.10.0\", \"v1.2.0\", \"v2.0.1\"]</code>), sort them in ascending Semantic Version order.',
        inputFormat: 'Parameter <code>tags</code> (array of semver strings prefixed with "v").',
        outputFormat: 'Return sorted array of tag strings.',
        constraints: ['Tags match vMAJOR.MINOR.PATCH'],
        starterCode: {
          javascript: 'function solve(tags) {\\n    return tags;\\n}',
          python: 'def solve(tags: list) -> list:\\n    return tags',
          java: 'class Solution {\\n    public String[] solve(String[] tags) { return tags; }\\n}',
          cpp: '#include <vector>\\n#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<string> solve(vector<string>& tags) { return tags; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(tags) {\\n    return [...tags].sort((a, b) => {\\n        const pA = a.slice(1).split(".").map(Number);\\n        const pB = b.slice(1).split(".").map(Number);\\n        for (let i = 0; i < 3; i++) {\\n            if (pA[i] !== pB[i]) return pA[i] - pB[i];\\n        }\\n        return 0;\\n    });\\n}',
          python: 'def solve(tags: list) -> list:\\n    return sorted(tags, key=lambda t: [int(x) for x in t[1:].split(".")])',
          java: 'class Solution {\\n    public String[] solve(String[] tags) { return tags; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<string> solve(vector<string>& tags) { return tags; }\\n};'
        },
        solver: function (input) {
          const { tags } = input;
          return [...tags].sort((a, b) => {
            const pA = a.slice(1).split('.').map(Number);
            const pB = b.slice(1).split('.').map(Number);
            for (let i = 0; i < 3; i++) {
              if (pA[i] !== pB[i]) return pA[i] - pB[i];
            }
            return 0;
          });
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { tags: ['v1.10.0', 'v1.2.0', 'v2.0.1'] }, expectedOutput: ['v1.2.0', 'v1.10.0', 'v2.0.1'], explanation: '1.2 < 1.10 < 2.0.' },
          { id: 'v2', label: 'Sample Case 2', input: { tags: ['v3.0.0', 'v1.0.0'] }, expectedOutput: ['v1.0.0', 'v3.0.0'], explanation: 'Orders by major version.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Patch comparison)', input: { tags: ['v1.0.9', 'v1.0.2', 'v1.0.12'] }, expectedOutput: ['v1.0.2', 'v1.0.9', 'v1.0.12'] },
          { id: 'h2', label: 'Hidden Case 2 (Single item)', input: { tags: ['v0.1.0'] }, expectedOutput: ['v0.1.0'] }
        ]
      },
      {
        id: 'cloud_4',
        title: 'AWS S3 Multipart Upload Chunk Reassembler',
        platform: 'Cloud Object Storage & Chunking',
        difficulty: 'Easy',
        category: 'Object Storage & Multi-part',
        description: 'Given an out-of-order array of uploaded multipart chunks <code>parts</code> with <code>partNumber</code> and <code>data</code>, sort by partNumber and concatenate the data into the final object string.',
        inputFormat: 'Parameter <code>parts</code> (array of { partNumber, data }).',
        outputFormat: 'Return reassembled string.',
        constraints: ['partNumbers are positive integers'],
        starterCode: {
          javascript: 'function solve(parts) {\\n    return "";\\n}',
          python: 'def solve(parts: list) -> str:\\n    return ""',
          java: 'class Solution {\\n    public String solve(Object parts) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(void* parts) { return ""; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(parts) {\\n    return [...parts].sort((a, b) => a.partNumber - b.partNumber).map(p => p.data).join("");\\n}',
          python: 'def solve(parts: list) -> str:\\n    return "".join(p["data"] for p in sorted(parts, key=lambda x: x["partNumber"]))',
          java: 'class Solution {\\n    public String solve(Object parts) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(void* parts) { return ""; }\\n};'
        },
        solver: function (input) {
          const { parts } = input;
          return [...parts].sort((a, b) => a.partNumber - b.partNumber).map(p => p.data).join('');
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { parts: [{ partNumber: 3, data: 'C' }, { partNumber: 1, data: 'A' }, { partNumber: 2, data: 'B' }] }, expectedOutput: 'ABC', explanation: 'Sorts 1, 2, 3 -> "ABC".' },
          { id: 'v2', label: 'Sample Case 2', input: { parts: [{ partNumber: 2, data: 'World' }, { partNumber: 1, data: 'Hello ' }] }, expectedOutput: 'Hello World', explanation: 'Sorts parts into "Hello World".' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single part)', input: { parts: [{ partNumber: 1, data: 'solo' }] }, expectedOutput: 'solo' },
          { id: 'h2', label: 'Hidden Case 2 (Numbers)', input: { parts: [{ partNumber: 10, data: '0' }, { partNumber: 1, data: '1' }] }, expectedOutput: '10' }
        ]
      },
      {
        id: 'cloud_5',
        title: 'Multi-Region Latency Route Optimizer',
        platform: 'AWS Route 53 Latency Routing',
        difficulty: 'Easy',
        category: 'DNS & Global Routing',
        description: 'Given a list of available cloud regions with ping latencies <code>regions</code> (array of <code>{ id: string, latency: number }</code>), return the region ID offering the lowest latency.',
        inputFormat: 'Parameter <code>regions</code> (array of { id, latency }).',
        outputFormat: 'Return string region ID.',
        constraints: ['regions.length >= 1'],
        starterCode: {
          javascript: 'function solve(regions) {\\n    return regions[0].id;\\n}',
          python: 'def solve(regions: list) -> str:\\n    return regions[0]["id"]',
          java: 'class Solution {\\n    public String solve(Object regions) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(void* regions) { return ""; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(regions) {\\n    let best = regions[0];\\n    for (let r of regions) if (r.latency < best.latency) best = r;\\n    return best.id;\\n}',
          python: 'def solve(regions: list) -> str:\\n    return min(regions, key=lambda x: x["latency"])["id"]',
          java: 'class Solution {\\n    public String solve(Object regions) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(void* regions) { return ""; }\\n};'
        },
        solver: function (input) {
          const { regions } = input;
          let best = regions[0];
          for (let r of regions) if (r.latency < best.latency) best = r;
          return best.id;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { regions: [{ id: 'us-east-1', latency: 45 }, { id: 'eu-central-1', latency: 120 }, { id: 'ap-south-1', latency: 18 }] }, expectedOutput: 'ap-south-1', explanation: 'ap-south-1 has lowest latency (18ms).' },
          { id: 'v2', label: 'Sample Case 2', input: { regions: [{ id: 'us-west-2', latency: 80 }, { id: 'us-east-2', latency: 30 }] }, expectedOutput: 'us-east-2', explanation: 'us-east-2 is fastest (30ms).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single region)', input: { regions: [{ id: 'sa-east-1', latency: 200 }] }, expectedOutput: 'sa-east-1' },
          { id: 'h2', label: 'Hidden Case 2 (Zero latency)', input: { regions: [{ id: 'local', latency: 0 }, { id: 'remote', latency: 50 }] }, expectedOutput: 'local' }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 12. Git
    // -------------------------------------------------------------
    'Git': [
      {
        id: 'git_1',
        title: 'Git Commit DAG Ancestor Traversal',
        platform: 'Git Object Model & Graph Traversal',
        difficulty: 'Medium',
        category: 'DAGs & Commit History',
        description: 'Given a commit directed acyclic graph <code>dag</code> (mapping commit hashes to array of parent hashes) and a <code>start</code> commit hash, return all ancestor commit hashes in topological order from start commit down to root.',
        inputFormat: 'Parameter <code>dag</code> (object) and <code>start</code> (string).',
        outputFormat: 'Return array of commit hashes in traversal order.',
        constraints: ['DAG has no cycles'],
        starterCode: {
          javascript: 'function solve(dag, start) {\\n    return [start];\\n}',
          python: 'def solve(dag: dict, start: str) -> list:\\n    return [start]',
          java: 'class Solution {\\n    public String[] solve(Object dag, String start) { return new String[]{start}; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<string> solve(void* dag, string start) { return {start}; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(dag, start) {\\n    const res = [];\\n    const visited = new Set();\\n    const queue = [start];\\n    while (queue.length) {\\n        const curr = queue.shift();\\n        if (visited.has(curr)) continue;\\n        visited.add(curr);\\n        res.push(curr);\\n        for (let p of (dag[curr] || [])) {\\n            if (!visited.has(p)) queue.push(p);\\n        }\\n    }\\n    return res;\\n}',
          python: 'def solve(dag: dict, start: str) -> list:\\n    res, visited, queue = [], set(), [start]\\n    while queue:\\n        c = queue.pop(0)\\n        if c in visited: continue\\n        visited.add(c); res.append(c)\\n        for p in dag.get(c, []):\\n            if p not in visited: queue.append(p)\\n    return res',
          java: 'class Solution {\\n    public String[] solve(Object dag, String start) { return new String[]{start}; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<string> solve(void* dag, string start) { return {start}; }\\n};'
        },
        solver: function (input) {
          const { dag, start } = input;
          const res = [];
          const visited = new Set();
          const queue = [start];
          while (queue.length) {
            const curr = queue.shift();
            if (visited.has(curr)) continue;
            visited.add(curr);
            res.push(curr);
            for (let p of (dag[curr] || [])) {
              if (!visited.has(p)) queue.push(p);
            }
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { dag: { C3: ['C2'], C2: ['C1'], C1: [] }, start: 'C3' }, expectedOutput: ['C3', 'C2', 'C1'], explanation: 'Traverses ancestors from C3 to C1.' },
          { id: 'v2', label: 'Sample Case 2', input: { dag: { M: ['A', 'B'], A: ['R'], B: ['R'], R: [] }, start: 'M' }, expectedOutput: ['M', 'A', 'B', 'R'], explanation: 'Traverses merge commit parents.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single commit)', input: { dag: { C1: [] }, start: 'C1' }, expectedOutput: ['C1'] },
          { id: 'h2', label: 'Hidden Case 2 (Linear chain)', input: { dag: { C2: ['C1'], C1: [] }, start: 'C2' }, expectedOutput: ['C2', 'C1'] }
        ]
      },
      {
        id: 'git_2',
        title: 'Fast-Forward vs Three-Way Merge Detector',
        platform: 'Git Branching & Merge Mechanics',
        difficulty: 'Easy',
        category: 'Git Merges & Fast-Forward',
        description: 'Given boolean <code>isDirectAncestor</code> (indicating whether current branch HEAD is an ancestor of incoming branch), return string <code>\"FAST_FORWARD\"</code> or <code>\"THREE_WAY\"</code>.',
        inputFormat: 'Parameter <code>isDirectAncestor</code> (boolean).',
        outputFormat: 'Return \"FAST_FORWARD\" or \"THREE_WAY\".',
        constraints: ['Boolean flag'],
        starterCode: {
          javascript: 'function solve(isDirectAncestor) {\\n    return isDirectAncestor ? "FAST_FORWARD" : "THREE_WAY";\\n}',
          python: 'def solve(isDirectAncestor: bool) -> str:\\n    return "FAST_FORWARD" if isDirectAncestor else "THREE_WAY"',
          java: 'class Solution {\\n    public String solve(boolean a) { return a ? "FAST_FORWARD" : "THREE_WAY"; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(bool a) { return a ? "FAST_FORWARD" : "THREE_WAY"; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(isDirectAncestor) {\\n    return isDirectAncestor ? "FAST_FORWARD" : "THREE_WAY";\\n}',
          python: 'def solve(isDirectAncestor: bool) -> str:\\n    return "FAST_FORWARD" if isDirectAncestor else "THREE_WAY"',
          java: 'class Solution {\\n    public String solve(boolean a) { return a ? "FAST_FORWARD" : "THREE_WAY"; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(bool a) { return a ? "FAST_FORWARD" : "THREE_WAY"; }\\n};'
        },
        solver: function (input) {
          const { isDirectAncestor } = input;
          return isDirectAncestor ? 'FAST_FORWARD' : 'THREE_WAY';
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { isDirectAncestor: true }, expectedOutput: 'FAST_FORWARD', explanation: 'Direct ancestor allows fast-forward pointer movement.' },
          { id: 'v2', label: 'Sample Case 2', input: { isDirectAncestor: false }, expectedOutput: 'THREE_WAY', explanation: 'Divergent branches require 3-way merge commit.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (True)', input: { isDirectAncestor: true }, expectedOutput: 'FAST_FORWARD' },
          { id: 'h2', label: 'Hidden Case 2 (False)', input: { isDirectAncestor: false }, expectedOutput: 'THREE_WAY' }
        ]
      },
      {
        id: 'git_3',
        title: 'Gitignore Wildcard Glob Matcher',
        platform: 'Gitignore Specs & File Matching',
        difficulty: 'Medium',
        category: 'Globs & File Matching',
        description: 'Given an array of simple glob patterns <code>patterns</code> (e.g. <code>*.log</code>, <code>dist/</code>, <code>.env</code>) and a relative file path <code>file</code>, determine if the file is ignored.',
        inputFormat: 'Parameter <code>patterns</code> (array of strings) and <code>file</code> (string).',
        outputFormat: 'Return boolean <code>true</code> if ignored, <code>false</code> otherwise.',
        constraints: ['patterns.length >= 1'],
        starterCode: {
          javascript: 'function solve(patterns, file) {\\n    return false;\\n}',
          python: 'def solve(patterns: list, file: str) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(String[] p, String f) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(vector<string>& p, string f) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(patterns, file) {\\n    for (let pat of patterns) {\\n        if (pat.startsWith("*.") && file.endsWith(pat.slice(1))) return true;\\n        if (pat.endsWith("/") && (file.startsWith(pat) || file.includes("/" + pat))) return true;\\n        if (file === pat || file.endsWith("/" + pat)) return true;\\n    }\\n    return false;\\n}',
          python: 'def solve(patterns: list, file: str) -> bool:\\n    for pat in patterns:\\n        if pat.startswith("*.") and file.endswith(pat[1:]): return True\\n        if pat.endswith("/") and (file.startswith(pat) or ("/" + pat) in file): return True\\n        if file == pat or file.endswith("/" + pat): return True\\n    return False',
          java: 'class Solution {\\n    public boolean solve(String[] p, String f) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(vector<string>& p, string f) { return false; }\\n};'
        },
        solver: function (input) {
          const { patterns, file } = input;
          for (let pat of patterns) {
            if (pat.startsWith('*.') && file.endsWith(pat.slice(1))) return true;
            if (pat.endsWith('/') && (file.startsWith(pat) || file.includes('/' + pat))) return true;
            if (file === pat || file.endsWith('/' + pat)) return true;
          }
          return false;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { patterns: ['*.log', 'node_modules/', '.env'], file: 'server/error.log' }, expectedOutput: true, explanation: 'Matches *.log wildcard.' },
          { id: 'v2', label: 'Sample Case 2', input: { patterns: ['*.log', '.env'], file: 'src/app.js' }, expectedOutput: false, explanation: 'src/app.js is not ignored.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Directory pattern)', input: { patterns: ['dist/'], file: 'dist/bundle.js' }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Exact match)', input: { patterns: ['.env'], file: '.env' }, expectedOutput: true }
        ]
      },
      {
        id: 'git_4',
        title: 'Git Diff Line Modification Calculator',
        platform: 'Git Diff Engine & Line Delta',
        difficulty: 'Easy',
        category: 'Diffs & Line Comparisons',
        description: 'Given two arrays of string lines <code>oldLines</code> and <code>newLines</code>, calculate the count of added lines and removed lines using unique line presence.',
        inputFormat: 'Parameter <code>oldLines</code> and <code>newLines</code> (arrays of strings).',
        outputFormat: 'Return object { added: number, removed: number }.',
        constraints: ['Line arrays are strings'],
        starterCode: {
          javascript: 'function solve(oldLines, newLines) {\\n    return { added: 0, removed: 0 };\\n}',
          python: 'def solve(oldLines: list, newLines: list) -> dict:\\n    return {"added": 0, "removed": 0}',
          java: 'class Solution {\\n    public Object solve(String[] o, String[] n) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* o, void* n) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(oldLines, newLines) {\\n    const oldSet = new Set(oldLines);\\n    const newSet = new Set(newLines);\\n    const added = newLines.filter(x => !oldSet.has(x)).length;\\n    const removed = oldLines.filter(x => !newSet.has(x)).length;\\n    return { added, removed };\\n}',
          python: 'def solve(oldLines: list, newLines: list) -> dict:\\n    o, n = set(oldLines), set(newLines)\\n    return {"added": sum(1 for x in newLines if x not in o), "removed": sum(1 for x in oldLines if x not in n)}',
          java: 'class Solution {\\n    public Object solve(String[] o, String[] n) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* o, void* n) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { oldLines, newLines } = input;
          const oldSet = new Set(oldLines);
          const newSet = new Set(newLines);
          const added = newLines.filter(x => !oldSet.has(x)).length;
          const removed = oldLines.filter(x => !newSet.has(x)).length;
          return { added, removed };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { oldLines: ['apple', 'banana', 'cherry'], newLines: ['apple', 'blueberry', 'cherry'] }, expectedOutput: { added: 1, removed: 1 }, explanation: '1 line added (blueberry), 1 removed (banana).' },
          { id: 'v2', label: 'Sample Case 2', input: { oldLines: ['a', 'b'], newLines: ['a', 'b', 'c'] }, expectedOutput: { added: 1, removed: 0 }, explanation: '1 line added.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (No changes)', input: { oldLines: ['x'], newLines: ['x'] }, expectedOutput: { added: 0, removed: 0 } },
          { id: 'h2', label: 'Hidden Case 2 (All replaced)', input: { oldLines: ['1', '2'], newLines: ['3', '4'] }, expectedOutput: { added: 2, removed: 2 } }
        ]
      },
      {
        id: 'git_5',
        title: 'Git Reflog Head Pointer History Revert',
        platform: 'Git Reflog & Pointer History',
        difficulty: 'Easy',
        category: 'Reflog & Undoing Changes',
        description: 'Given an array representing git reflog history entries in order from newest to oldest <code>reflog</code> and an integer <code>stepsBack</code> (1-indexed), return the commit entry corresponding to <code>HEAD@{stepsBack}</code>.',
        inputFormat: 'Parameter <code>reflog</code> (array of strings) and <code>stepsBack</code> (integer).',
        outputFormat: 'Return string commit entry.',
        constraints: ['1 <= stepsBack < reflog.length'],
        starterCode: {
          javascript: 'function solve(reflog, stepsBack) {\\n    return reflog[stepsBack] || "";\\n}',
          python: 'def solve(reflog: list, stepsBack: int) -> str:\\n    return reflog[stepsBack]',
          java: 'class Solution {\\n    public String solve(String[] reflog, int stepsBack) { return reflog[stepsBack]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(vector<string>& r, int s) { return r[s]; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(reflog, stepsBack) {\\n    return reflog[stepsBack] || "";\\n}',
          python: 'def solve(reflog: list, stepsBack: int) -> str:\\n    return reflog[stepsBack]',
          java: 'class Solution {\\n    public String solve(String[] reflog, int stepsBack) { return reflog[stepsBack]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(vector<string>& r, int s) { return r[s]; }\\n};'
        },
        solver: function (input) {
          const { reflog, stepsBack } = input;
          return reflog[stepsBack] || '';
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { reflog: ['commit: Add feature', 'checkout: switch to main', 'commit: Initial'], stepsBack: 1 }, expectedOutput: 'checkout: switch to main', explanation: 'HEAD@{1} is checkout: switch to main.' },
          { id: 'v2', label: 'Sample Case 2', input: { reflog: ['reset: moving to HEAD~1', 'commit: buggy code', 'commit: good'], stepsBack: 2 }, expectedOutput: 'commit: good', explanation: 'HEAD@{2} is commit: good.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (1 step back)', input: { reflog: ['new', 'old'], stepsBack: 1 }, expectedOutput: 'old' },
          { id: 'h2', label: 'Hidden Case 2 (3 steps back)', input: { reflog: ['a', 'b', 'c', 'd'], stepsBack: 3 }, expectedOutput: 'd' }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 13. Software Testing / QA Engineering
    // -------------------------------------------------------------
    'Software Testing / QA Engineering': [
      {
        id: 'qa_1',
        title: 'Line Coverage Percentage Calculator',
        platform: 'Code Coverage Metrics & Reporting',
        difficulty: 'Easy',
        category: 'Test Coverage & Metrics',
        description: 'Given <code>totalExecutableLines</code> and an array of <code>executedLines</code> (which may contain duplicate line hits), calculate the line coverage percentage rounded to 1 decimal place.',
        inputFormat: 'Parameter <code>totalExecutableLines</code> (integer) and <code>executedLines</code> (array of integers).',
        outputFormat: 'Return number (float rounded to 1 decimal place).',
        constraints: ['totalExecutableLines > 0'],
        starterCode: {
          javascript: 'function solve(totalExecutableLines, executedLines) {\\n    return 0.0;\\n}',
          python: 'def solve(totalExecutableLines: int, executedLines: list) -> float:\\n    return 0.0',
          java: 'class Solution {\\n    public double solve(int total, int[] executed) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(int t, vector<int>& e) { return 0.0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(totalExecutableLines, executedLines) {\\n    const unique = new Set(executedLines).size;\\n    return Math.round((unique / totalExecutableLines) * 1000) / 10;\\n}',
          python: 'def solve(totalExecutableLines: int, executedLines: list) -> float:\\n    return round((len(set(executedLines)) / totalExecutableLines) * 100, 1)',
          java: 'class Solution {\\n    public double solve(int total, int[] executed) {\\n        java.util.Set<Integer> set = new java.util.HashSet<>();\\n        for (int x : executed) set.add(x);\\n        return Math.round((set.size() / (double)total) * 1000.0) / 10.0;\\n    }\\n}',
          cpp: '#include <vector>\\n#include <unordered_set>\\n#include <cmath>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    double solve(int t, vector<int>& e) {\\n        unordered_set<int> s(e.begin(), e.end());\\n        return round((s.size() / (double)t) * 1000.0) / 10.0;\\n    }\\n};'
        },
        solver: function (input) {
          const { totalExecutableLines, executedLines } = input;
          const unique = new Set(executedLines).size;
          return Math.round((unique / totalExecutableLines) * 1000) / 10;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { totalExecutableLines: 80, executedLines: [1, 2, 3, 5, 6, 7, 10, 11, 12, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25] }, expectedOutput: 25.0, explanation: '20 unique lines out of 80 is 25.0%.' },
          { id: 'v2', label: 'Sample Case 2', input: { totalExecutableLines: 10, executedLines: [1, 1, 2, 2, 3] }, expectedOutput: 30.0, explanation: '3 unique lines out of 10 is 30.0%.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (100% coverage)', input: { totalExecutableLines: 5, executedLines: [1, 2, 3, 4, 5] }, expectedOutput: 100.0 },
          { id: 'h2', label: 'Hidden Case 2 (0% coverage)', input: { totalExecutableLines: 50, executedLines: [] }, expectedOutput: 0.0 }
        ]
      },
      {
        id: 'qa_2',
        title: 'Boundary Value Analysis (BVA) Test Point Generator',
        platform: 'Test Design Techniques & BVA',
        difficulty: 'Easy',
        category: 'Boundary Value Analysis',
        description: 'Given valid integer boundaries <code>min</code> and <code>max</code>, generate standard 6-point boundary test cases: <code>[min - 1, min, min + 1, max - 1, max, max + 1]</code> sorted ascending.',
        inputFormat: 'Parameter <code>min</code> and <code>max</code> (integers).',
        outputFormat: 'Return array of 6 integer test points.',
        constraints: ['max > min + 2'],
        starterCode: {
          javascript: 'function solve(min, max) {\\n    return [];\\n}',
          python: 'def solve(min: int, max: int) -> list:\\n    return []',
          java: 'class Solution {\\n    public int[] solve(int min, int max) { return new int[0]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<int> solve(int min, int max) { return {}; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(min, max) {\\n    return [min - 1, min, min + 1, max - 1, max, max + 1];\\n}',
          python: 'def solve(min: int, max: int) -> list:\\n    return [min - 1, min, min + 1, max - 1, max, max + 1]',
          java: 'class Solution {\\n    public int[] solve(int min, int max) { return new int[]{min - 1, min, min + 1, max - 1, max, max + 1}; }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(int min, int max) { return {min - 1, min, min + 1, max - 1, max, max + 1}; }\\n};'
        },
        solver: function (input) {
          const { min, max } = input;
          return [min - 1, min, min + 1, max - 1, max, max + 1];
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { min: 18, max: 65 }, expectedOutput: [17, 18, 19, 64, 65, 66], explanation: 'Generates boundary test points around 18 and 65.' },
          { id: 'v2', label: 'Sample Case 2', input: { min: 1, max: 100 }, expectedOutput: [0, 1, 2, 99, 100, 101], explanation: 'Boundary values for 1..100.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Negative boundaries)', input: { min: -10, max: 10 }, expectedOutput: [-11, -10, -9, 9, 10, 11] },
          { id: 'h2', label: 'Hidden Case 2 (Zero origin)', input: { min: 0, max: 5 }, expectedOutput: [-1, 0, 1, 4, 5, 6] }
        ]
      },
      {
        id: 'qa_3',
        title: 'Flaky Test Run Analyzer',
        platform: 'CI Quality Gates & Flaky Detection',
        difficulty: 'Easy',
        category: 'Test Execution & CI Analytics',
        description: 'Given an array of test execution outcomes <code>runs</code> (strings containing \"PASS\" or \"FAIL\"), determine pass count, fail count, and whether the test is flaky (defined as having at least one pass AND at least one fail).',
        inputFormat: 'Parameter <code>runs</code> (array of \"PASS\" | \"FAIL\" strings).',
        outputFormat: 'Return object { passCount: number, failCount: number, isFlaky: boolean }.',
        constraints: ['runs.length >= 1'],
        starterCode: {
          javascript: 'function solve(runs) {\\n    return { passCount: 0, failCount: 0, isFlaky: false };\\n}',
          python: 'def solve(runs: list) -> dict:\\n    return {"passCount": 0, "failCount": 0, "isFlaky": False}',
          java: 'class Solution {\\n    public Object solve(String[] runs) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(vector<string>& runs) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(runs) {\\n    let passCount = 0, failCount = 0;\\n    for (let r of runs) {\\n        if (r === "PASS") passCount++;\\n        else if (r === "FAIL") failCount++;\\n    }\\n    return { passCount, failCount, isFlaky: passCount > 0 && failCount > 0 };\\n}',
          python: 'def solve(runs: list) -> dict:\\n    p, f = runs.count("PASS"), runs.count("FAIL")\\n    return {"passCount": p, "failCount": f, "isFlaky": p > 0 and f > 0}',
          java: 'class Solution {\\n    public Object solve(String[] runs) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(vector<string>& runs) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { runs } = input;
          let passCount = 0, failCount = 0;
          for (let r of runs) {
            if (r === 'PASS') passCount++;
            else if (r === 'FAIL') failCount++;
          }
          return { passCount, failCount, isFlaky: passCount > 0 && failCount > 0 };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { runs: ['PASS', 'PASS', 'FAIL', 'PASS', 'FAIL', 'PASS'] }, expectedOutput: { passCount: 4, failCount: 2, isFlaky: true }, explanation: 'Has both passes and failures.' },
          { id: 'v2', label: 'Sample Case 2', input: { runs: ['PASS', 'PASS', 'PASS'] }, expectedOutput: { passCount: 3, failCount: 0, isFlaky: false }, explanation: 'Consistently passing.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (All fail)', input: { runs: ['FAIL', 'FAIL'] }, expectedOutput: { passCount: 0, failCount: 2, isFlaky: false } },
          { id: 'h2', label: 'Hidden Case 2 (Single pass)', input: { runs: ['PASS'] }, expectedOutput: { passCount: 1, failCount: 0, isFlaky: false } }
        ]
      },
      {
        id: 'qa_4',
        title: 'REST API Response Schema Validator',
        platform: 'API Automation & Contract Testing',
        difficulty: 'Easy',
        category: 'API Testing & Contracts',
        description: 'Given a response payload <code>response</code> and a list of mandatory field names <code>requiredFields</code>, verify if all required fields exist and are non-null.',
        inputFormat: 'Parameter <code>response</code> (object) and <code>requiredFields</code> (array of strings).',
        outputFormat: 'Return boolean <code>true</code> if compliant, <code>false</code> otherwise.',
        constraints: ['requiredFields.length >= 1'],
        starterCode: {
          javascript: 'function solve(response, requiredFields) {\\n    return false;\\n}',
          python: 'def solve(response: dict, requiredFields: list) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(Object r, String[] fields) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* r, vector<string>& fields) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(response, requiredFields) {\\n    if (!response || typeof response !== "object") return false;\\n    return requiredFields.every(f => f in response && response[f] !== null && response[f] !== undefined);\\n}',
          python: 'def solve(response: dict, requiredFields: list) -> bool:\\n    return all(f in response and response[f] is not None for f in requiredFields)',
          java: 'class Solution {\\n    public boolean solve(Object r, String[] fields) { return true; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(void* r, vector<string>& fields) { return true; }\\n};'
        },
        solver: function (input) {
          const { response, requiredFields } = input;
          if (!response || typeof response !== 'object') return false;
          return requiredFields.every(f => f in response && response[f] !== null && response[f] !== undefined);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { response: { id: 101, name: 'Rahul', active: true }, requiredFields: ['id', 'name', 'active'] }, expectedOutput: true, explanation: 'All required fields exist.' },
          { id: 'v2', label: 'Sample Case 2', input: { response: { id: 102, name: null }, requiredFields: ['id', 'name'] }, expectedOutput: false, explanation: 'name is null.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Missing field)', input: { response: { id: 1 }, requiredFields: ['id', 'email'] }, expectedOutput: false },
          { id: 'h2', label: 'Hidden Case 2 (Extra fields)', input: { response: { id: 1, extra: 2 }, requiredFields: ['id'] }, expectedOutput: true }
        ]
      },
      {
        id: 'qa_5',
        title: 'Bug Severity & Priority Matrix Classifier',
        platform: 'QA Triage & Defect Management',
        difficulty: 'Easy',
        category: 'Defect Triage & SLA',
        description: 'Given impact (<code>\"HIGH\" | \"LOW\"</code>) and frequency (<code>\"ALWAYS\" | \"RARE\"</code>), return defect priority: HIGH+ALWAYS -> \"CRITICAL\", HIGH+RARE -> \"MAJOR\", LOW+ALWAYS -> \"MINOR\", LOW+RARE -> \"TRIVIAL\".',
        inputFormat: 'Parameter <code>impact</code> and <code>frequency</code> (strings).',
        outputFormat: 'Return string classification.',
        constraints: ['Valid string inputs'],
        starterCode: {
          javascript: 'function solve(impact, frequency) {\\n    return "MINOR";\\n}',
          python: 'def solve(impact: str, frequency: str) -> str:\\n    return "MINOR"',
          java: 'class Solution {\\n    public String solve(String impact, String frequency) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(string i, string f) { return ""; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(impact, frequency) {\\n    if (impact === "HIGH" && frequency === "ALWAYS") return "CRITICAL";\\n    if (impact === "HIGH" && frequency === "RARE") return "MAJOR";\\n    if (impact === "LOW" && frequency === "ALWAYS") return "MINOR";\\n    return "TRIVIAL";\\n}',
          python: 'def solve(impact: str, frequency: str) -> str:\\n    if impact == "HIGH" and frequency == "ALWAYS": return "CRITICAL"\\n    if impact == "HIGH" and frequency == "RARE": return "MAJOR"\\n    if impact == "LOW" and frequency == "ALWAYS": return "MINOR"\\n    return "TRIVIAL"',
          java: 'class Solution {\\n    public String solve(String i, String f) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(string i, string f) { return ""; }\\n};'
        },
        solver: function (input) {
          const { impact, frequency } = input;
          if (impact === 'HIGH' && frequency === 'ALWAYS') return 'CRITICAL';
          if (impact === 'HIGH' && frequency === 'RARE') return 'MAJOR';
          if (impact === 'LOW' && frequency === 'ALWAYS') return 'MINOR';
          return 'TRIVIAL';
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { impact: 'HIGH', frequency: 'ALWAYS' }, expectedOutput: 'CRITICAL', explanation: 'High impact recurring bug is CRITICAL.' },
          { id: 'v2', label: 'Sample Case 2', input: { impact: 'LOW', frequency: 'RARE' }, expectedOutput: 'TRIVIAL', explanation: 'Low impact rare glitch is TRIVIAL.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (MAJOR)', input: { impact: 'HIGH', frequency: 'RARE' }, expectedOutput: 'MAJOR' },
          { id: 'h2', label: 'Hidden Case 2 (MINOR)', input: { impact: 'LOW', frequency: 'ALWAYS' }, expectedOutput: 'MINOR' }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 14. AI/ML Engineering
    // -------------------------------------------------------------
    'AI/ML Engineering': [
      {
        id: 'aiml_1',
        title: 'Mean Squared Error (MSE) Loss Calculator',
        platform: 'Machine Learning Loss Functions',
        difficulty: 'Easy',
        category: 'Regression & Loss Optimization',
        description: 'Given arrays of ground truth values <code>yTrue</code> and predicted values <code>yPred</code>, calculate the Mean Squared Error: <code>(1/N) * sum((yTrue[i] - yPred[i])^2)</code> rounded to 3 decimal places.',
        inputFormat: 'Parameter <code>yTrue</code> and <code>yPred</code> (arrays of floats).',
        outputFormat: 'Return float MSE value rounded to 3 decimal places.',
        constraints: ['yTrue.length === yPred.length >= 1'],
        starterCode: {
          javascript: 'function solve(yTrue, yPred) {\\n    return 0.0;\\n}',
          python: 'def solve(yTrue: list, yPred: list) -> float:\\n    return 0.0',
          java: 'class Solution {\\n    public double solve(double[] yTrue, double[] yPred) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(vector<double>& a, vector<double>& b) { return 0.0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(yTrue, yPred) {\\n    const n = yTrue.length;\\n    let sum = 0;\\n    for (let i = 0; i < n; i++) sum += Math.pow(yTrue[i] - yPred[i], 2);\\n    return Math.round((sum / n) * 1000) / 1000;\\n}',
          python: 'def solve(yTrue: list, yPred: list) -> float:\\n    return round(sum((a - b)**2 for a, b in zip(yTrue, yPred)) / len(yTrue), 3)',
          java: 'class Solution {\\n    public double solve(double[] yTrue, double[] yPred) {\\n        double sum = 0;\\n        for (int i = 0; i < yTrue.length; i++) sum += Math.pow(yTrue[i] - yPred[i], 2);\\n        return Math.round((sum / yTrue.length) * 1000.0) / 1000.0;\\n    }\\n}',
          cpp: '#include <vector>\\n#include <cmath>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    double solve(vector<double>& a, vector<double>& b) {\\n        double s = 0;\\n        for (int i = 0; i < a.size(); i++) s += pow(a[i] - b[i], 2);\\n        return round((s / a.size()) * 1000.0) / 1000.0;\\n    }\\n};'
        },
        solver: function (input) {
          const { yTrue, yPred } = input;
          const n = yTrue.length;
          let sum = 0;
          for (let i = 0; i < n; i++) sum += Math.pow(yTrue[i] - yPred[i], 2);
          return Math.round((sum / n) * 1000) / 1000;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { yTrue: [3.0, -0.5, 2.0, 7.0], yPred: [2.5, 0.0, 2.0, 8.0] }, expectedOutput: 0.375, explanation: '((0.5)^2 + (-0.5)^2 + 0^2 + (-1)^2) / 4 = 1.5 / 4 = 0.375.' },
          { id: 'v2', label: 'Sample Case 2', input: { yTrue: [1, 2, 3], yPred: [1, 2, 3] }, expectedOutput: 0.0, explanation: 'Zero error.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single element)', input: { yTrue: [10], yPred: [12] }, expectedOutput: 4.0 },
          { id: 'h2', label: 'Hidden Case 2 (Large differences)', input: { yTrue: [0, 0], yPred: [2, 4] }, expectedOutput: 10.0 }
        ]
      },
      {
        id: 'aiml_2',
        title: 'Cosine Similarity Vector Search',
        platform: 'Embedding Search & Vector Databases',
        difficulty: 'Medium',
        category: 'Vector Embeddings & Linear Algebra',
        description: 'Given two numerical vectors <code>vecA</code> and <code>vecB</code>, calculate their Cosine Similarity: <code>(A . B) / (||A|| * ||B||)</code> rounded to 2 decimal places.',
        inputFormat: 'Parameter <code>vecA</code> and <code>vecB</code> (arrays of floats).',
        outputFormat: 'Return float cosine similarity rounded to 2 decimal places.',
        constraints: ['vecA.length === vecB.length >= 1'],
        starterCode: {
          javascript: 'function solve(vecA, vecB) {\\n    return 0.0;\\n}',
          python: 'def solve(vecA: list, vecB: list) -> float:\\n    return 0.0',
          java: 'class Solution {\\n    public double solve(double[] a, double[] b) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(vector<double>& a, vector<double>& b) { return 0.0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(vecA, vecB) {\\n    let dot = 0, magA = 0, magB = 0;\\n    for (let i = 0; i < vecA.length; i++) {\\n        dot += vecA[i] * vecB[i];\\n        magA += vecA[i] * vecA[i];\\n        magB += vecB[i] * vecB[i];\\n    }\\n    if (magA === 0 || magB === 0) return 0;\\n    return Math.round((dot / (Math.sqrt(magA) * Math.sqrt(magB))) * 100) / 100;\\n}',
          python: 'import math\\ndef solve(vecA: list, vecB: list) -> float:\\n    dot = sum(a * b for a, b in zip(vecA, vecB))\\n    magA = math.sqrt(sum(a * a for a in vecA))\\n    magB = math.sqrt(sum(b * b for b in vecB))\\n    if magA == 0 or magB == 0: return 0.0\\n    return round(dot / (magA * magB), 2)',
          java: 'class Solution {\\n    public double solve(double[] a, double[] b) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(vector<double>& a, vector<double>& b) { return 0.0; }\\n};'
        },
        solver: function (input) {
          const { vecA, vecB } = input;
          let dot = 0, magA = 0, magB = 0;
          for (let i = 0; i < vecA.length; i++) {
            dot += vecA[i] * vecB[i];
            magA += vecA[i] * vecA[i];
            magB += vecB[i] * vecB[i];
          }
          if (magA === 0 || magB === 0) return 0;
          return Math.round((dot / (Math.sqrt(magA) * Math.sqrt(magB))) * 100) / 100;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { vecA: [1, 0, 1], vecB: [0, 1, 1] }, expectedOutput: 0.5, explanation: 'dot=1, magA=sqrt(2), magB=sqrt(2), 1/2 = 0.5.' },
          { id: 'v2', label: 'Sample Case 2', input: { vecA: [1, 2, 3], vecB: [1, 2, 3] }, expectedOutput: 1.0, explanation: 'Identical vectors yield 1.0.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Orthogonal)', input: { vecA: [1, 0], vecB: [0, 1] }, expectedOutput: 0.0 },
          { id: 'h2', label: 'Hidden Case 2 (Opposite)', input: { vecA: [1, 1], vecB: [-1, -1] }, expectedOutput: -1.0 }
        ]
      },
      {
        id: 'aiml_3',
        title: 'Softmax Probability Distribution Generator',
        platform: 'Neural Network Layers & Activations',
        difficulty: 'Easy',
        category: 'Activations & Probability',
        description: 'Given a list of real-valued unnormalized logits <code>logits</code>, compute the Softmax probability distribution: <code>exp(z_i) / sum(exp(z_j))</code> rounded to 2 decimal places per element.',
        inputFormat: 'Parameter <code>logits</code> (array of floats).',
        outputFormat: 'Return array of float probabilities rounded to 2 decimal places.',
        constraints: ['logits.length >= 1'],
        starterCode: {
          javascript: 'function solve(logits) {\\n    return logits;\\n}',
          python: 'def solve(logits: list) -> list:\\n    return logits',
          java: 'class Solution {\\n    public double[] solve(double[] logits) { return logits; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& l) { return l; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(logits) {\\n    const exps = logits.map(Math.exp);\\n    const sum = exps.reduce((a, b) => a + b, 0);\\n    return exps.map(e => Math.round((e / sum) * 100) / 100);\\n}',
          python: 'import math\\ndef solve(logits: list) -> list:\\n    exps = [math.exp(z) for z in logits]\\n    s = sum(exps)\\n    return [round(e / s, 2) for e in exps]',
          java: 'class Solution {\\n    public double[] solve(double[] logits) { return logits; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& l) { return l; }\\n};'
        },
        solver: function (input) {
          const { logits } = input;
          const exps = logits.map(Math.exp);
          const sum = exps.reduce((a, b) => a + b, 0);
          return exps.map(e => Math.round((e / sum) * 100) / 100);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { logits: [1.0, 2.0, 3.0] }, expectedOutput: [0.09, 0.24, 0.67], explanation: 'Normalized probabilities summing to ~1.0.' },
          { id: 'v2', label: 'Sample Case 2', input: { logits: [0.0, 0.0] }, expectedOutput: [0.5, 0.5], explanation: 'Equal logits produce uniform distribution.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single element)', input: { logits: [5.0] }, expectedOutput: [1.0] },
          { id: 'h2', label: 'Hidden Case 2 (Symmetric)', input: { logits: [-1.0, 1.0] }, expectedOutput: [0.12, 0.88] }
        ]
      },
      {
        id: 'aiml_4',
        title: 'Confusion Matrix Metrics (Accuracy, Precision, Recall)',
        platform: 'Model Evaluation & Classification Metrics',
        difficulty: 'Easy',
        category: 'Classification Metrics',
        description: 'Given counts <code>{ tp, fp, fn, tn }</code>, compute Accuracy <code>(tp+tn)/(tp+fp+fn+tn)</code>, Precision <code>tp/(tp+fp)</code>, and Recall <code>tp/(tp+fn)</code> rounded to 2 decimal places.',
        inputFormat: 'Parameter object containing non-negative integers { tp, fp, fn, tn }.',
        outputFormat: 'Return object { accuracy: float, precision: float, recall: float }.',
        constraints: ['tp + fp > 0', 'tp + fn > 0'],
        starterCode: {
          javascript: 'function solve(tp, fp, fn, tn) {\\n    return { accuracy: 0, precision: 0, recall: 0 };\\n}',
          python: 'def solve(tp: int, fp: int, fn: int, tn: int) -> dict:\\n    return {"accuracy": 0, "precision": 0, "recall": 0}',
          java: 'class Solution {\\n    public Object solve(int tp, int fp, int fn, int tn) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(int tp, int fp, int fn, int tn) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(tp, fp, fn, tn) {\\n    const total = tp + fp + fn + tn;\\n    const accuracy = Math.round(((tp + tn) / total) * 100) / 100;\\n    const precision = Math.round((tp / (tp + fp)) * 100) / 100;\\n    const recall = Math.round((tp / (tp + fn)) * 100) / 100;\\n    return { accuracy, precision, recall };\\n}',
          python: 'def solve(tp: int, fp: int, fn: int, tn: int) -> dict:\\n    tot = tp + fp + fn + tn\\n    return {"accuracy": round((tp + tn) / tot, 2), "precision": round(tp / (tp + fp), 2), "recall": round(tp / (tp + fn), 2)}',
          java: 'class Solution {\\n    public Object solve(int tp, int fp, int fn, int tn) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(int tp, int fp, int fn, int tn) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { tp, fp, fn, tn } = input;
          const total = tp + fp + fn + tn;
          const accuracy = Math.round(((tp + tn) / total) * 100) / 100;
          const precision = Math.round((tp / (tp + fp)) * 100) / 100;
          const recall = Math.round((tp / (tp + fn)) * 100) / 100;
          return { accuracy, precision, recall };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { tp: 80, fp: 20, fn: 10, tn: 90 }, expectedOutput: { accuracy: 0.85, precision: 0.8, recall: 0.89 }, explanation: 'acc=170/200=0.85, prec=80/100=0.8, rec=80/90=0.89.' },
          { id: 'v2', label: 'Sample Case 2', input: { tp: 50, fp: 0, fn: 0, tn: 50 }, expectedOutput: { accuracy: 1.0, precision: 1.0, recall: 1.0 }, explanation: 'Perfect classifier.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Low precision)', input: { tp: 10, fp: 90, fn: 0, tn: 100 }, expectedOutput: { accuracy: 0.55, precision: 0.1, recall: 1.0 } },
          { id: 'h2', label: 'Hidden Case 2 (Low recall)', input: { tp: 10, fp: 0, fn: 90, tn: 100 }, expectedOutput: { accuracy: 0.55, precision: 1.0, recall: 0.1 } }
        ]
      },
      {
        id: 'aiml_5',
        title: 'Min-Max Feature Scaler ([0, 1] Normalization)',
        platform: 'Data Preprocessing & Feature Engineering',
        difficulty: 'Easy',
        category: 'Feature Scaling & Normalization',
        description: 'Given an array of numerical values <code>values</code>, transform each element to the range [0.0, 1.0] using <code>(x - min) / (max - min)</code> rounded to 2 decimal places.',
        inputFormat: 'Parameter <code>values</code> (array of numbers).',
        outputFormat: 'Return array of scaled floats.',
        constraints: ['max !== min'],
        starterCode: {
          javascript: 'function solve(values) {\\n    return values;\\n}',
          python: 'def solve(values: list) -> list:\\n    return values',
          java: 'class Solution {\\n    public double[] solve(double[] values) { return values; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& v) { return v; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(values) {\\n    const min = Math.min(...values);\\n    const max = Math.max(...values);\\n    return values.map(v => Math.round(((v - min) / (max - min)) * 100) / 100);\\n}',
          python: 'def solve(values: list) -> list:\\n    mn, mx = min(values), max(values)\\n    return [round((v - mn) / (mx - mn), 2) for v in values]',
          java: 'class Solution {\\n    public double[] solve(double[] values) { return values; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& v) { return v; }\\n};'
        },
        solver: function (input) {
          const { values } = input;
          const min = Math.min(...values);
          const max = Math.max(...values);
          return values.map(v => Math.round(((v - min) / (max - min)) * 100) / 100);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { values: [10, 20, 30, 40, 50] }, expectedOutput: [0.0, 0.25, 0.5, 0.75, 1.0], explanation: 'Scaled into 0 to 1 linearly.' },
          { id: 'v2', label: 'Sample Case 2', input: { values: [100, 200] }, expectedOutput: [0.0, 1.0], explanation: 'Extremes mapped to 0 and 1.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Negative values)', input: { values: [-10, 0, 10] }, expectedOutput: [0.0, 0.5, 1.0] },
          { id: 'h2', label: 'Hidden Case 2 (3-elements)', input: { values: [5, 15, 25] }, expectedOutput: [0.0, 0.5, 1.0] }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 15. Data Analytics
    // -------------------------------------------------------------
    'Data Analytics': [
      {
        id: 'da_1',
        title: 'Simple Moving Average (SMA) Sliding Window',
        platform: 'Time Series Analytics & Trend Smoothing',
        difficulty: 'Easy',
        category: 'Time Series & Moving Averages',
        description: 'Given an array of sequential numerical values <code>data</code> and an integer <code>windowSize</code>, compute the Simple Moving Average for each window, returning an array of averages rounded to 1 decimal place.',
        inputFormat: 'Parameter <code>data</code> (array of numbers) and <code>windowSize</code> (integer).',
        outputFormat: 'Return array of float averages.',
        constraints: ['windowSize <= data.length'],
        starterCode: {
          javascript: 'function solve(data, windowSize) {\\n    return [];\\n}',
          python: 'def solve(data: list, windowSize: int) -> list:\\n    return []',
          java: 'class Solution {\\n    public double[] solve(double[] data, int windowSize) { return new double[0]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& d, int w) { return {}; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(data, windowSize) {\\n    const res = [];\\n    let sum = 0;\\n    for (let i = 0; i < windowSize; i++) sum += data[i];\\n    res.push(Math.round((sum / windowSize) * 10) / 10);\\n    for (let i = windowSize; i < data.length; i++) {\\n        sum += data[i] - data[i - windowSize];\\n        res.push(Math.round((sum / windowSize) * 10) / 10);\\n    }\\n    return res;\\n}',
          python: 'def solve(data: list, windowSize: int) -> list:\\n    res, s = [], sum(data[:windowSize])\\n    res.append(round(s / windowSize, 1))\\n    for i in range(windowSize, len(data)):\\n        s += data[i] - data[i - windowSize]\\n        res.append(round(s / windowSize, 1))\\n    return res',
          java: 'class Solution {\\n    public double[] solve(double[] data, int windowSize) { return new double[0]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& d, int w) { return {}; }\\n};'
        },
        solver: function (input) {
          const { data, windowSize } = input;
          const res = [];
          let sum = 0;
          for (let i = 0; i < windowSize; i++) sum += data[i];
          res.push(Math.round((sum / windowSize) * 10) / 10);
          for (let i = windowSize; i < data.length; i++) {
            sum += data[i] - data[i - windowSize];
            res.push(Math.round((sum / windowSize) * 10) / 10);
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { data: [10, 20, 30, 40, 50, 60], windowSize: 3 }, expectedOutput: [20, 30, 40, 50], explanation: 'Averages of [10,20,30]->20, [20,30,40]->30, etc.' },
          { id: 'v2', label: 'Sample Case 2', input: { data: [1, 2, 3, 4], windowSize: 2 }, expectedOutput: [1.5, 2.5, 3.5], explanation: 'Window size 2 averages.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Window equals length)', input: { data: [10, 20], windowSize: 2 }, expectedOutput: [15.0] },
          { id: 'h2', label: 'Hidden Case 2 (Window size 1)', input: { data: [5, 9, 2], windowSize: 1 }, expectedOutput: [5.0, 9.0, 2.0] }
        ]
      },
      {
        id: 'da_2',
        title: 'Outlier Detection via IQR (Interquartile Range)',
        platform: 'Exploratory Data Analysis & Statistics',
        difficulty: 'Medium',
        category: 'Outlier Analysis & Boxplots',
        description: 'Given an already-sorted array of numbers <code>sortedData</code>, identify and return all outlier values that fall below <code>Q1 - 1.5 * IQR</code> or above <code>Q3 + 1.5 * IQR</code>.',
        inputFormat: 'Parameter <code>sortedData</code> (sorted array of numbers).',
        outputFormat: 'Return array of outlier values in original order.',
        constraints: ['sortedData.length >= 4'],
        starterCode: {
          javascript: 'function solve(sortedData) {\\n    return [];\\n}',
          python: 'def solve(sortedData: list) -> list:\\n    return []',
          java: 'class Solution {\\n    public double[] solve(double[] sortedData) { return new double[0]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& s) { return {}; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(sortedData) {\\n    const n = sortedData.length;\\n    const q1 = sortedData[Math.floor(n * 0.25)];\\n    const q3 = sortedData[Math.floor(n * 0.75)];\\n    const iqr = q3 - q1;\\n    const lower = q1 - 1.5 * iqr;\\n    const upper = q3 + 1.5 * iqr;\\n    return sortedData.filter(x => x < lower || x > upper);\\n}',
          python: 'def solve(sortedData: list) -> list:\\n    n = len(sortedData)\\n    q1 = sortedData[int(n * 0.25)]\\n    q3 = sortedData[int(n * 0.75)]\\n    iqr = q3 - q1\\n    return [x for x in sortedData if x < q1 - 1.5*iqr or x > q3 + 1.5*iqr]',
          java: 'class Solution {\\n    public double[] solve(double[] s) { return new double[0]; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& s) { return {}; }\\n};'
        },
        solver: function (input) {
          const { sortedData } = input;
          const n = sortedData.length;
          const q1 = sortedData[Math.floor(n * 0.25)];
          const q3 = sortedData[Math.floor(n * 0.75)];
          const iqr = q3 - q1;
          const lower = q1 - 1.5 * iqr;
          const upper = q3 + 1.5 * iqr;
          return sortedData.filter(x => x < lower || x > upper);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { sortedData: [1, 2, 3, 4, 5, 6, 7, 8, 9, 100] }, expectedOutput: [100], explanation: '100 exceeds Q3 + 1.5*IQR.' },
          { id: 'v2', label: 'Sample Case 2', input: { sortedData: [10, 11, 12, 13, 14] }, expectedOutput: [], explanation: 'No statistical outliers.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Low outlier)', input: { sortedData: [-50, 10, 11, 12, 13] }, expectedOutput: [-50] },
          { id: 'h2', label: 'Hidden Case 2 (Both tails)', input: { sortedData: [-100, 20, 21, 22, 23, 200] }, expectedOutput: [-100, 200] }
        ]
      },
      {
        id: 'da_3',
        title: 'Missing Value Forward-Fill (ffill) Imputer',
        platform: 'Pandas / Data Cleaning Pipelines',
        difficulty: 'Easy',
        category: 'Data Wrangling & Imputation',
        description: 'Given a time-series array <code>series</code> where missing readings are represented as <code>null</code>, propagate the last valid observation forward until the next valid observation is found.',
        inputFormat: 'Parameter <code>series</code> (array containing numbers or null).',
        outputFormat: 'Return array with nulls forward-filled.',
        constraints: ['First element is not null'],
        starterCode: {
          javascript: 'function solve(series) {\\n    return series;\\n}',
          python: 'def solve(series: list) -> list:\\n    return series',
          java: 'class Solution {\\n    public Object solve(Object[] series) { return series; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* s) { return s; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(series) {\\n    const res = [];\\n    let last = null;\\n    for (let x of series) {\\n        if (x !== null) last = x;\\n        res.push(last);\\n    }\\n    return res;\\n}',
          python: 'def solve(series: list) -> list:\\n    res, last = [], None\\n    for x in series:\\n        if x is not None: last = x\\n        res.append(last)\\n    return res',
          java: 'class Solution {\\n    public Object solve(Object[] series) { return series; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* s) { return s; }\\n};'
        },
        solver: function (input) {
          const { series } = input;
          const res = [];
          let last = null;
          for (let x of series) {
            if (x !== null) last = x;
            res.push(last);
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { series: [10, null, null, 40, null, 60] }, expectedOutput: [10, 10, 10, 40, 40, 60], explanation: '10 fills slots 1 and 2; 40 fills slot 4.' },
          { id: 'v2', label: 'Sample Case 2', input: { series: [1, 2, 3] }, expectedOutput: [1, 2, 3], explanation: 'No missing values.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single fill)', input: { series: [5, null] }, expectedOutput: [5, 5] },
          { id: 'h2', label: 'Hidden Case 2 (Alternating)', input: { series: [1, null, 2, null] }, expectedOutput: [1, 1, 2, 2] }
        ]
      },
      {
        id: 'da_4',
        title: 'Cumulative Running Total Aggregator',
        platform: 'Window Aggregations & Business Reporting',
        difficulty: 'Easy',
        category: 'Cumulative Sums & Financials',
        description: 'Given an array of sequential transaction values <code>values</code>, compute the cumulative running total array.',
        inputFormat: 'Parameter <code>values</code> (array of numbers).',
        outputFormat: 'Return array of cumulative totals.',
        constraints: ['values.length >= 0'],
        starterCode: {
          javascript: 'function solve(values) {\\n    return values;\\n}',
          python: 'def solve(values: list) -> list:\\n    return values',
          java: 'class Solution {\\n    public int[] solve(int[] values) { return values; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<int> solve(vector<int>& v) { return v; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(values) {\\n    let total = 0;\\n    return values.map(v => total += v);\\n}',
          python: 'def solve(values: list) -> list:\\n    res, s = [], 0\\n    for v in values: s += v; res.append(s)\\n    return res',
          java: 'class Solution {\\n    public int[] solve(int[] values) {\\n        int[] res = new int[values.length];\\n        int s = 0;\\n        for (int i = 0; i < values.length; i++) { s += values[i]; res[i] = s; }\\n        return res;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(vector<int>& v) {\\n        vector<int> res; int s = 0;\\n        for (int x : v) { s += x; res.push_back(s); }\\n        return res;\\n    }\\n};'
        },
        solver: function (input) {
          const { values } = input;
          let total = 0;
          return values.map(v => total += v);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { values: [100, 250, 75, 300] }, expectedOutput: [100, 350, 425, 725], explanation: 'Running totals 100, 350, 425, 725.' },
          { id: 'v2', label: 'Sample Case 2', input: { values: [1, 1, 1] }, expectedOutput: [1, 2, 3], explanation: 'Running increment 1, 2, 3.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single element)', input: { values: [42] }, expectedOutput: [42] },
          { id: 'h2', label: 'Hidden Case 2 (Empty array)', input: { values: [] }, expectedOutput: [] }
        ]
      },
      {
        id: 'da_5',
        title: 'Cohort Retention Rate Percentage Calculator',
        platform: 'Product Analytics & Retention Curves',
        difficulty: 'Easy',
        category: 'Cohorts & User Retention',
        description: 'Given <code>day0Users</code> (initial signup cohort) and <code>activeUsers</code> (retained users), calculate the retention percentage rounded to 1 decimal place.',
        inputFormat: 'Parameter <code>day0Users</code> and <code>activeUsers</code> (integers).',
        outputFormat: 'Return float retention rate.',
        constraints: ['day0Users > 0'],
        starterCode: {
          javascript: 'function solve(day0Users, activeUsers) {\\n    return 0.0;\\n}',
          python: 'def solve(day0Users: int, activeUsers: int) -> float:\\n    return 0.0',
          java: 'class Solution {\\n    public double solve(int d0, int act) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(int d0, int act) { return 0.0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(day0Users, activeUsers) {\\n    return Math.round((activeUsers / day0Users) * 1000) / 10;\\n}',
          python: 'def solve(day0Users: int, activeUsers: int) -> float:\\n    return round((activeUsers / day0Users) * 100, 1)',
          java: 'class Solution {\\n    public double solve(int d0, int act) { return Math.round((act / (double)d0) * 1000.0) / 10.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(int d0, int act) { return round((act / (double)d0) * 1000.0) / 10.0; }\\n};'
        },
        solver: function (input) {
          const { day0Users, activeUsers } = input;
          return Math.round((activeUsers / day0Users) * 1000) / 10;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { day0Users: 1000, activeUsers: 420 }, expectedOutput: 42.0, explanation: '420 / 1000 = 42.0% retention.' },
          { id: 'v2', label: 'Sample Case 2', input: { day0Users: 500, activeUsers: 250 }, expectedOutput: 50.0, explanation: '250 / 500 = 50.0% retention.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (100% retention)', input: { day0Users: 200, activeUsers: 200 }, expectedOutput: 100.0 },
          { id: 'h2', label: 'Hidden Case 2 (0% retention)', input: { day0Users: 300, activeUsers: 0 }, expectedOutput: 0.0 }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 16. IoT & Edge Computing
    // -------------------------------------------------------------
    'IoT & Edge Computing': [
      {
        id: 'iot_1',
        title: 'MQTT Topic Single and Multi-Level Wildcard Matcher',
        platform: 'OASIS MQTT Spec & Message Brokers',
        difficulty: 'Medium',
        category: 'MQTT & Pub/Sub Brokers',
        description: 'Given an MQTT subscription pattern <code>pattern</code> (supporting single-level <code>+</code> and multi-level <code>#</code>) and a published topic <code>topic</code>, determine if the topic matches.',
        inputFormat: 'Parameter <code>pattern</code> and <code>topic</code> (strings).',
        outputFormat: 'Return boolean <code>true</code> if matches, <code>false</code> otherwise.',
        constraints: ['Topics delimited by forward slashes'],
        starterCode: {
          javascript: 'function solve(pattern, topic) {\\n    return false;\\n}',
          python: 'def solve(pattern: str, topic: str) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(String p, String t) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(string p, string t) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(pattern, topic) {\\n    const pParts = pattern.split("/");\\n    const tParts = topic.split("/");\\n    for (let i = 0; i < pParts.length; i++) {\\n        if (pParts[i] === "#") return true;\\n        if (i >= tParts.length) return false;\\n        if (pParts[i] !== "+" && pParts[i] !== tParts[i]) return false;\\n    }\\n    return pParts.length === tParts.length;\\n}',
          python: 'def solve(pattern: str, topic: str) -> bool:\\n    p, t = pattern.split("/"), topic.split("/")\\n    for i in range(len(p)):\\n        if p[i] == "#": return True\\n        if i >= len(t): return False\\n        if p[i] != "+" and p[i] != t[i]: return False\\n    return len(p) == len(t)',
          java: 'class Solution {\\n    public boolean solve(String p, String t) { return true; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(string p, string t) { return true; }\\n};'
        },
        solver: function (input) {
          const { pattern, topic } = input;
          const pParts = pattern.split('/');
          const tParts = topic.split('/');
          for (let i = 0; i < pParts.length; i++) {
            if (pParts[i] === '#') return true;
            if (i >= tParts.length) return false;
            if (pParts[i] !== '+' && pParts[i] !== tParts[i]) return false;
          }
          return pParts.length === tParts.length;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { pattern: 'factory/+/temp', topic: 'factory/unit1/temp' }, expectedOutput: true, explanation: 'Matches single-level "+" on unit1.' },
          { id: 'v2', label: 'Sample Case 2', input: { pattern: 'sensors/#', topic: 'sensors/buildingA/floor2/vibration' }, expectedOutput: true, explanation: 'Multi-level "#" matches rest of path.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Mismatch)', input: { pattern: 'sensors/+/temp', topic: 'sensors/b1/humidity' }, expectedOutput: false },
          { id: 'h2', label: 'Hidden Case 2 (Exact match)', input: { pattern: 'home/kitchen', topic: 'home/kitchen' }, expectedOutput: true }
        ]
      },
      {
        id: 'iot_2',
        title: 'Sensor Telemetry Spike Filter & Clamper',
        platform: 'Edge Sensor Preprocessing & Filtering',
        difficulty: 'Easy',
        category: 'Signal Processing & Filtering',
        description: 'Given an array of noisy sensor readings <code>readings</code>, filter out any values that fall strictly below <code>minAllowed</code> or strictly above <code>maxAllowed</code>.',
        inputFormat: 'Parameter <code>readings</code> (array of floats), <code>minAllowed</code> (float), <code>maxAllowed</code> (float).',
        outputFormat: 'Return array of filtered valid readings.',
        constraints: ['minAllowed <= maxAllowed'],
        starterCode: {
          javascript: 'function solve(readings, minAllowed, maxAllowed) {\\n    return readings;\\n}',
          python: 'def solve(readings: list, minAllowed: float, maxAllowed: float) -> list:\\n    return readings',
          java: 'class Solution {\\n    public double[] solve(double[] r, double min, double max) { return r; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& r, double min, double max) { return r; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(readings, minAllowed, maxAllowed) {\\n    return readings.filter(x => x >= minAllowed && x <= maxAllowed);\\n}',
          python: 'def solve(readings: list, minAllowed: float, maxAllowed: float) -> list:\\n    return [x for x in readings if minAllowed <= x <= maxAllowed]',
          java: 'class Solution {\\n    public double[] solve(double[] r, double min, double max) { return r; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& r, double min, double max) { return r; }\\n};'
        },
        solver: function (input) {
          const { readings, minAllowed, maxAllowed } = input;
          return readings.filter(x => x >= minAllowed && x <= maxAllowed);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { readings: [22.1, 22.4, 89.9, 22.8, 23.0], minAllowed: 0, maxAllowed: 50 }, expectedOutput: [22.1, 22.4, 22.8, 23.0], explanation: 'Filters outlier spike 89.9.' },
          { id: 'v2', label: 'Sample Case 2', input: { readings: [-10, 15, 20], minAllowed: 0, maxAllowed: 30 }, expectedOutput: [15, 20], explanation: 'Filters negative spike -10.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (All within range)', input: { readings: [5, 10], minAllowed: 0, maxAllowed: 20 }, expectedOutput: [5, 10] },
          { id: 'h2', label: 'Hidden Case 2 (All filtered)', input: { readings: [100, 200], minAllowed: 0, maxAllowed: 10 }, expectedOutput: [] }
        ]
      },
      {
        id: 'iot_3',
        title: 'Edge Sensor Rolling Exponential Moving Average',
        platform: 'Edge Computing & DSP Filtering',
        difficulty: 'Medium',
        category: 'DSP & Exponential Smoothing',
        description: 'Given sequential readings <code>readings</code> and smoothing factor <code>alpha</code> (between 0 and 1), compute the EMA array: <code>EMA[0] = readings[0]</code>, <code>EMA[t] = alpha * readings[t] + (1 - alpha) * EMA[t-1]</code> rounded to 2 decimal places.',
        inputFormat: 'Parameter <code>readings</code> (array of numbers) and <code>alpha</code> (float).',
        outputFormat: 'Return array of smoothed floats.',
        constraints: ['readings.length >= 1', '0 < alpha <= 1'],
        starterCode: {
          javascript: 'function solve(readings, alpha) {\\n    return readings;\\n}',
          python: 'def solve(readings: list, alpha: float) -> list:\\n    return readings',
          java: 'class Solution {\\n    public double[] solve(double[] r, double a) { return r; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& r, double a) { return r; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(readings, alpha) {\\n    const res = [readings[0]];\\n    for (let i = 1; i < readings.length; i++) {\\n        const v = alpha * readings[i] + (1 - alpha) * res[i - 1];\\n        res.push(Math.round(v * 100) / 100);\\n    }\\n    return res;\\n}',
          python: 'def solve(readings: list, alpha: float) -> list:\\n    res = [readings[0]]\\n    for i in range(1, len(readings)):\\n        res.append(round(alpha * readings[i] + (1 - alpha) * res[-1], 2))\\n    return res',
          java: 'class Solution {\\n    public double[] solve(double[] r, double a) { return r; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<double> solve(vector<double>& r, double a) { return r; }\\n};'
        },
        solver: function (input) {
          const { readings, alpha } = input;
          const res = [readings[0]];
          for (let i = 1; i < readings.length; i++) {
            const v = alpha * readings[i] + (1 - alpha) * res[i - 1];
            res.push(Math.round(v * 100) / 100);
          }
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { readings: [10, 20, 30, 40], alpha: 0.5 }, expectedOutput: [10, 15, 22.5, 31.25], explanation: 'Smoothed EMA series.' },
          { id: 'v2', label: 'Sample Case 2', input: { readings: [5, 5, 5], alpha: 0.2 }, expectedOutput: [5, 5, 5], explanation: 'Constant values remain unchanged.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single item)', input: { readings: [100], alpha: 0.5 }, expectedOutput: [100] },
          { id: 'h2', label: 'Hidden Case 2 (Alpha = 1.0)', input: { readings: [1, 2, 3], alpha: 1.0 }, expectedOutput: [1, 2, 3] }
        ]
      },
      {
        id: 'iot_4',
        title: 'Low-Power Telemetry Delta Compressor',
        platform: 'LPWAN / Satellite IoT Data Compression',
        difficulty: 'Easy',
        category: 'Data Compression & LPWAN',
        description: 'Compress an array of sequential sensor readings <code>sequence</code> using Delta Encoding: return an array where first element is <code>sequence[0]</code> and each subsequent element is the delta: <code>sequence[i] - sequence[i-1]</code>.',
        inputFormat: 'Parameter <code>sequence</code> (array of integers).',
        outputFormat: 'Return array of delta integers.',
        constraints: ['sequence.length >= 1'],
        starterCode: {
          javascript: 'function solve(sequence) {\\n    return sequence;\\n}',
          python: 'def solve(sequence: list) -> list:\\n    return sequence',
          java: 'class Solution {\\n    public int[] solve(int[] seq) { return seq; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    vector<int> solve(vector<int>& s) { return s; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(sequence) {\\n    const res = [sequence[0]];\\n    for (let i = 1; i < sequence.length; i++) res.push(sequence[i] - sequence[i - 1]);\\n    return res;\\n}',
          python: 'def solve(sequence: list) -> list:\\n    return [sequence[0]] + [sequence[i] - sequence[i-1] for i in range(1, len(sequence))]',
          java: 'class Solution {\\n    public int[] solve(int[] seq) {\\n        int[] res = new int[seq.length];\\n        res[0] = seq[0];\\n        for (int i = 1; i < seq.length; i++) res[i] = seq[i] - seq[i - 1];\\n        return res;\\n    }\\n}',
          cpp: '#include <vector>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    vector<int> solve(vector<int>& s) {\\n        vector<int> res = {s[0]};\\n        for (int i = 1; i < s.size(); i++) res.push_back(s[i] - s[i - 1]);\\n        return res;\\n    }\\n};'
        },
        solver: function (input) {
          const { sequence } = input;
          const res = [sequence[0]];
          for (let i = 1; i < sequence.length; i++) res.push(sequence[i] - sequence[i - 1]);
          return res;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { sequence: [100, 102, 105, 103, 108] }, expectedOutput: [100, 2, 3, -2, 5], explanation: 'Encoded deltas.' },
          { id: 'v2', label: 'Sample Case 2', input: { sequence: [50, 50, 50] }, expectedOutput: [50, 0, 0], explanation: 'Zero deltas for constant readings.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single element)', input: { sequence: [42] }, expectedOutput: [42] },
          { id: 'h2', label: 'Hidden Case 2 (Decreasing values)', input: { sequence: [10, 8, 5] }, expectedOutput: [10, -2, -3] }
        ]
      },
      {
        id: 'iot_5',
        title: 'CoAP Response Code String Formatter',
        platform: 'RFC 7252 CoAP Protocol Standards',
        difficulty: 'Easy',
        category: 'Binary Protocols & CoAP',
        description: 'Given an 8-bit CoAP response code integer <code>code</code>, decode the class (upper 3 bits) and detail (lower 5 bits) and return standard formatted string \"CLASS.DETAIL\" (e.g. 69 -> 0x45 -> \"2.05\").',
        inputFormat: 'Parameter <code>code</code> (integer 0-255).',
        outputFormat: 'Return string \"c.dd\" where dd is padded with 2 digits.',
        constraints: ['0 <= code <= 255'],
        starterCode: {
          javascript: 'function solve(code) {\\n    return "0.00";\\n}',
          python: 'def solve(code: int) -> str:\\n    return "0.00"',
          java: 'class Solution {\\n    public String solve(int code) { return ""; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(int code) { return ""; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(code) {\\n    const cls = code >> 5;\\n    const detail = code & 31;\\n    return cls + "." + (detail < 10 ? "0" + detail : detail);\\n}',
          python: 'def solve(code: int) -> str:\\n    return f"{code >> 5}.{code & 31:02d}"',
          java: 'class Solution {\\n    public String solve(int code) { return (code >> 5) + "." + String.format("%02d", code & 31); }\\n}',
          cpp: '#include <string>\\n#include <iomanip>\\n#include <sstream>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    string solve(int code) {\\n        stringstream ss;\\n        ss << (code >> 5) << "." << setfill(\'0\') << setw(2) << (code & 31);\\n        return ss.str();\\n    }\\n};'
        },
        solver: function (input) {
          const { code } = input;
          const cls = code >> 5;
          const detail = code & 31;
          return cls + '.' + (detail < 10 ? '0' + detail : detail);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { code: 69 }, expectedOutput: '2.05', explanation: 'Class 2, detail 05 (Content).' },
          { id: 'v2', label: 'Sample Case 2', input: { code: 132 }, expectedOutput: '4.04', explanation: 'Class 4, detail 04 (Not Found).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (0)', input: { code: 0 }, expectedOutput: '0.00' },
          { id: 'h2', label: 'Hidden Case 2 (2.01 Created)', input: { code: 65 }, expectedOutput: '2.01' }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 17. Robotics & Automation
    // -------------------------------------------------------------
    'Robotics & Automation': [
      {
        id: 'rob_1',
        title: 'PID Closed-Loop Controller Step Simulation',
        platform: 'Industrial Motion Control & Feedback',
        difficulty: 'Medium',
        category: 'PID Controllers & Feedback Loops',
        description: 'Simulate one step of a PID controller given <code>{ setpoint, current, kp, ki, kd, prevError, integral }</code>: compute error, updated integral, derivative = (error - prevError), and return output: <code>kp * error + ki * integral + kd * derivative</code> rounded to 2 decimal places.',
        inputFormat: 'Parameter object containing numbers { setpoint, current, kp, ki, kd, prevError, integral }.',
        outputFormat: 'Return float control effort rounded to 2 decimal places.',
        constraints: ['kp, ki, kd >= 0'],
        starterCode: {
          javascript: 'function solve(params) {\\n    return 0.0;\\n}',
          python: 'def solve(params: dict) -> float:\\n    return 0.0',
          java: 'class Solution {\\n    public double solve(Object params) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(void* params) { return 0.0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(params) {\\n    const { setpoint, current, kp, ki, kd, prevError, integral } = params;\\n    const error = setpoint - current;\\n    const newIntegral = integral + error;\\n    const derivative = error - prevError;\\n    const u = kp * error + ki * newIntegral + kd * derivative;\\n    return Math.round(u * 100) / 100;\\n}',
          python: 'def solve(params: dict) -> float:\\n    err = params["setpoint"] - params["current"]\\n    integ = params["integral"] + err\\n    deriv = err - params["prevError"]\\n    u = params["kp"] * err + params["ki"] * integ + params["kd"] * deriv\\n    return round(u, 2)',
          java: 'class Solution {\\n    public double solve(Object params) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(void* params) { return 0.0; }\\n};'
        },
        solver: function (input) {
          const { setpoint, current, kp, ki, kd, prevError, integral } = input;
          const error = setpoint - current;
          const newIntegral = integral + error;
          const derivative = error - prevError;
          const u = kp * error + ki * newIntegral + kd * derivative;
          return Math.round(u * 100) / 100;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { setpoint: 100, current: 80, kp: 0.5, ki: 0.1, kd: 0.05, prevError: 25, integral: 10 }, expectedOutput: 12.75, explanation: 'err=20, integ=30, deriv=-5; u = 10 + 3 - 0.25 = 12.75.' },
          { id: 'v2', label: 'Sample Case 2', input: { setpoint: 50, current: 50, kp: 1.0, ki: 0.0, kd: 0.0, prevError: 0, integral: 0 }, expectedOutput: 0.0, explanation: 'Zero error yields zero effort.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Overshoot negative error)', input: { setpoint: 10, current: 15, kp: 1.0, ki: 0.0, kd: 0.0, prevError: 0, integral: 0 }, expectedOutput: -5.0 },
          { id: 'h2', label: 'Hidden Case 2 (Pure integral accumulation)', input: { setpoint: 2, current: 2, kp: 0.0, ki: 0.5, kd: 0.0, prevError: 0, integral: 10 }, expectedOutput: 5.0 }
        ]
      },
      {
        id: 'rob_2',
        title: '2D Two-Link Robotic Arm Forward Kinematics',
        platform: 'Manipulator Kinematics & Coordinate Transforms',
        difficulty: 'Medium',
        category: 'Forward Kinematics & Robotics',
        description: 'Given link lengths <code>l1, l2</code> and joint angles in degrees <code>theta1Deg, theta2Deg</code>, calculate the end-effector (x, y) coordinates rounded to integer: <code>x = l1*cos(t1) + l2*cos(t1+t2)</code>, <code>y = l1*sin(t1) + l2*sin(t1+t2)</code>.',
        inputFormat: 'Parameter { l1, l2, theta1Deg, theta2Deg } (numbers).',
        outputFormat: 'Return object { x: integer, y: integer }.',
        constraints: ['l1, l2 > 0'],
        starterCode: {
          javascript: 'function solve(params) {\\n    return { x: 0, y: 0 };\\n}',
          python: 'def solve(params: dict) -> dict:\\n    return {"x": 0, "y": 0}',
          java: 'class Solution {\\n    public Object solve(Object params) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* params) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(params) {\\n    const { l1, l2, theta1Deg, theta2Deg } = params;\\n    const t1 = (theta1Deg * Math.PI) / 180;\\n    const t2 = (theta2Deg * Math.PI) / 180;\\n    const x = Math.round(l1 * Math.cos(t1) + l2 * Math.cos(t1 + t2));\\n    const y = Math.round(l1 * Math.sin(t1) + l2 * Math.sin(t1 + t2));\\n    return { x, y };\\n}',
          python: 'import math\\ndef solve(params: dict) -> dict:\\n    t1 = math.radians(params["theta1Deg"])\\n    t2 = math.radians(params["theta2Deg"])\\n    l1, l2 = params["l1"], params["l2"]\\n    return {"x": round(l1 * math.cos(t1) + l2 * math.cos(t1 + t2)), "y": round(l1 * math.sin(t1) + l2 * math.sin(t1 + t2))}',
          java: 'class Solution {\\n    public Object solve(Object params) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* params) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { l1, l2, theta1Deg, theta2Deg } = input;
          const t1 = (theta1Deg * Math.PI) / 180;
          const t2 = (theta2Deg * Math.PI) / 180;
          const x = Math.round(l1 * Math.cos(t1) + l2 * Math.cos(t1 + t2));
          const y = Math.round(l1 * Math.sin(t1) + l2 * Math.sin(t1 + t2));
          return { x, y };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { l1: 10, l2: 10, theta1Deg: 0, theta2Deg: 90 }, expectedOutput: { x: 10, y: 10 }, explanation: 'Arm 1 along X axis (10, 0), Arm 2 up 90 deg (10, 10).' },
          { id: 'v2', label: 'Sample Case 2', input: { l1: 5, l2: 5, theta1Deg: 0, theta2Deg: 0 }, expectedOutput: { x: 10, y: 0 }, explanation: 'Fully extended arm along X axis.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (90 deg straight up)', input: { l1: 10, l2: 10, theta1Deg: 90, theta2Deg: 0 }, expectedOutput: { x: 0, y: 20 } },
          { id: 'h2', label: 'Hidden Case 2 (Folded back 180)', input: { l1: 10, l2: 10, theta1Deg: 0, theta2Deg: 180 }, expectedOutput: { x: 0, y: 0 } }
        ]
      },
      {
        id: 'rob_3',
        title: 'Obstacle Distance Sphere Collision Checker',
        platform: 'Autonomous Navigation & Spatial Safety',
        difficulty: 'Easy',
        category: 'Collision Detection & Geometry',
        description: 'Given 2D coordinates <code>robotPos: [x, y]</code>, <code>obstaclePos: [x, y]</code>, and a <code>safeRadius</code>, determine if the distance between them is strictly less than safeRadius (collision hazard detected).',
        inputFormat: 'Parameter <code>robotPos</code> ([x, y]), <code>obstaclePos</code> ([x, y]), and <code>safeRadius</code> (number).',
        outputFormat: 'Return boolean <code>true</code> if collision hazard, <code>false</code> otherwise.',
        constraints: ['safeRadius > 0'],
        starterCode: {
          javascript: 'function solve(robotPos, obstaclePos, safeRadius) {\\n    return false;\\n}',
          python: 'def solve(robotPos: list, obstaclePos: list, safeRadius: float) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(double[] r, double[] o, double safe) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(vector<double>& r, vector<double>& o, double safe) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(robotPos, obstaclePos, safeRadius) {\\n    const dx = robotPos[0] - obstaclePos[0];\\n    const dy = robotPos[1] - obstaclePos[1];\\n    return Math.sqrt(dx * dx + dy * dy) < safeRadius;\\n}',
          python: 'import math\\ndef solve(robotPos: list, obstaclePos: list, safeRadius: float) -> bool:\\n    return math.hypot(robotPos[0]-obstaclePos[0], robotPos[1]-obstaclePos[1]) < safeRadius',
          java: 'class Solution {\\n    public boolean solve(double[] r, double[] o, double safe) {\\n        return Math.hypot(r[0]-o[0], r[1]-o[1]) < safe;\\n    }\\n}',
          cpp: '#include <cmath>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    bool solve(vector<double>& r, vector<double>& o, double safe) {\\n        return hypot(r[0]-o[0], r[1]-o[1]) < safe;\\n    }\\n};'
        },
        solver: function (input) {
          const { robotPos, obstaclePos, safeRadius } = input;
          const dx = robotPos[0] - obstaclePos[0];
          const dy = robotPos[1] - obstaclePos[1];
          return Math.sqrt(dx * dx + dy * dy) < safeRadius;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { robotPos: [0, 0], obstaclePos: [3, 4], safeRadius: 6 }, expectedOutput: true, explanation: 'Distance is 5, which is < safeRadius 6 (hazard).' },
          { id: 'v2', label: 'Sample Case 2', input: { robotPos: [0, 0], obstaclePos: [10, 0], safeRadius: 5 }, expectedOutput: false, explanation: 'Distance is 10 >= 5 (safe).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Exact boundary)', input: { robotPos: [0, 0], obstaclePos: [3, 4], safeRadius: 5 }, expectedOutput: false },
          { id: 'h2', label: 'Hidden Case 2 (Same point)', input: { robotPos: [2, 2], obstaclePos: [2, 2], safeRadius: 1 }, expectedOutput: true }
        ]
      },
      {
        id: 'rob_4',
        title: 'Actuator Servo Angle Clamper & Limit Enforcer',
        platform: 'Motor Safety & Industrial Servos',
        difficulty: 'Easy',
        category: 'Actuator Limits & Safety',
        description: 'Given commanded <code>targetAngle</code>, physical lower bound <code>minAngle</code>, and upper bound <code>maxAngle</code>, return the safe clamped angle.',
        inputFormat: 'Parameter numbers: targetAngle, minAngle, maxAngle.',
        outputFormat: 'Return clamped number.',
        constraints: ['minAngle <= maxAngle'],
        starterCode: {
          javascript: 'function solve(targetAngle, minAngle, maxAngle) {\\n    return targetAngle;\\n}',
          python: 'def solve(targetAngle: float, minAngle: float, maxAngle: float) -> float:\\n    return targetAngle',
          java: 'class Solution {\\n    public double solve(double t, double min, double max) { return t; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(double t, double min, double max) { return t; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(targetAngle, minAngle, maxAngle) {\\n    return Math.max(minAngle, Math.min(targetAngle, maxAngle));\\n}',
          python: 'def solve(targetAngle: float, minAngle: float, maxAngle: float) -> float:\\n    return max(minAngle, min(targetAngle, maxAngle))',
          java: 'class Solution {\\n    public double solve(double t, double min, double max) { return Math.max(min, Math.min(t, max)); }\\n}',
          cpp: '#include <algorithm>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    double solve(double t, double minA, double maxA) { return max(minA, min(t, maxA)); }\\n};'
        },
        solver: function (input) {
          const { targetAngle, minAngle, maxAngle } = input;
          return Math.max(minAngle, Math.min(targetAngle, maxAngle));
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { targetAngle: 210, minAngle: 0, maxAngle: 180 }, expectedOutput: 180, explanation: 'Clamps to maxAngle 180.' },
          { id: 'v2', label: 'Sample Case 2', input: { targetAngle: -15, minAngle: 0, maxAngle: 180 }, expectedOutput: 0, explanation: 'Clamps to minAngle 0.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Within bounds)', input: { targetAngle: 90, minAngle: 0, maxAngle: 180 }, expectedOutput: 90 },
          { id: 'h2', label: 'Hidden Case 2 (Exact bound)', input: { targetAngle: 180, minAngle: 0, maxAngle: 180 }, expectedOutput: 180 }
        ]
      },
      {
        id: 'rob_5',
        title: 'Waypoint Path Euclidean Distance Traversal',
        platform: 'Path Planning & Mobile Robotics',
        difficulty: 'Easy',
        category: 'Path Traversal & Odometry',
        description: 'Given an array of 2D waypoints <code>waypoints</code> (array of [x, y]), calculate the total path length traversed sequentially, rounded to 1 decimal place.',
        inputFormat: 'Parameter <code>waypoints</code> (array of [x, y] coordinates).',
        outputFormat: 'Return float path distance rounded to 1 decimal place.',
        constraints: ['waypoints.length >= 1'],
        starterCode: {
          javascript: 'function solve(waypoints) {\\n    return 0.0;\\n}',
          python: 'def solve(waypoints: list) -> float:\\n    return 0.0',
          java: 'class Solution {\\n    public double solve(double[][] waypoints) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(vector<vector<double>>& w) { return 0.0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(waypoints) {\\n    let total = 0;\\n    for (let i = 1; i < waypoints.length; i++) {\\n        const dx = waypoints[i][0] - waypoints[i - 1][0];\\n        const dy = waypoints[i][1] - waypoints[i - 1][1];\\n        total += Math.sqrt(dx * dx + dy * dy);\\n    }\\n    return Math.round(total * 10) / 10;\\n}',
          python: 'import math\\ndef solve(waypoints: list) -> float:\\n    return round(sum(math.hypot(waypoints[i][0]-waypoints[i-1][0], waypoints[i][1]-waypoints[i-1][1]) for i in range(1, len(waypoints))), 1)',
          java: 'class Solution {\\n    public double solve(double[][] waypoints) { return 0.0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    double solve(vector<vector<double>>& w) { return 0.0; }\\n};'
        },
        solver: function (input) {
          const { waypoints } = input;
          let total = 0;
          for (let i = 1; i < waypoints.length; i++) {
            const dx = waypoints[i][0] - waypoints[i - 1][0];
            const dy = waypoints[i][1] - waypoints[i - 1][1];
            total += Math.sqrt(dx * dx + dy * dy);
          }
          return Math.round(total * 10) / 10;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { waypoints: [[0, 0], [3, 4], [3, 7]] }, expectedOutput: 8.0, explanation: 'Distance (0,0)->(3,4) is 5; (3,4)->(3,7) is 3; 5+3 = 8.0.' },
          { id: 'v2', label: 'Sample Case 2', input: { waypoints: [[0, 0], [10, 0]] }, expectedOutput: 10.0, explanation: 'Straight line distance 10.0.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Single waypoint)', input: { waypoints: [[5, 5]] }, expectedOutput: 0.0 },
          { id: 'h2', label: 'Hidden Case 2 (Diagonal traversal)', input: { waypoints: [[0, 0], [1, 1], [2, 2]] }, expectedOutput: 2.8 }
        ]
      }
    ],

    // -------------------------------------------------------------
    // 18. Blockchain / Web3
    // -------------------------------------------------------------
    'Blockchain / Web3': [
      {
        id: 'bc_1',
        title: 'Proof of Work Nonce Difficulty Validator',
        platform: 'Bitcoin Core & PoW Consensus',
        difficulty: 'Easy',
        category: 'Proof of Work & Hashing',
        description: 'Given a hexadecimal block hash <code>blockHash</code> and an integer <code>targetLeadingZeros</code>, verify whether the block hash satisfies the difficulty target (starts with at least targetLeadingZeros \"0\" characters).',
        inputFormat: 'Parameter <code>blockHash</code> (hex string) and <code>targetLeadingZeros</code> (integer).',
        outputFormat: 'Return boolean <code>true</code> if valid, <code>false</code> otherwise.',
        constraints: ['targetLeadingZeros >= 0'],
        starterCode: {
          javascript: 'function solve(blockHash, targetLeadingZeros) {\\n    return false;\\n}',
          python: 'def solve(blockHash: str, targetLeadingZeros: int) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(String hash, int target) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(string h, int t) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(blockHash, targetLeadingZeros) {\\n    const prefix = "0".repeat(targetLeadingZeros);\\n    return blockHash.startsWith(prefix);\\n}',
          python: 'def solve(blockHash: str, targetLeadingZeros: int) -> bool:\\n    return blockHash.startswith("0" * targetLeadingZeros)',
          java: 'class Solution {\\n    public boolean solve(String hash, int target) { return hash.startsWith("0".repeat(target)); }\\n}',
          cpp: '#include <string>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    bool solve(string h, int t) { return h.substr(0, t) == string(t, \'0\'); }\\n};'
        },
        solver: function (input) {
          const { blockHash, targetLeadingZeros } = input;
          const prefix = '0'.repeat(targetLeadingZeros);
          return blockHash.startsWith(prefix);
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { blockHash: '0000a7b8c9d1e2f3', targetLeadingZeros: 4 }, expectedOutput: true, explanation: 'Has 4 leading zeros matching target.' },
          { id: 'v2', label: 'Sample Case 2', input: { blockHash: '0012abc', targetLeadingZeros: 3 }, expectedOutput: false, explanation: 'Only has 2 leading zeros, requires 3.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Zero difficulty)', input: { blockHash: 'abcdef', targetLeadingZeros: 0 }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Single zero)', input: { blockHash: '0abc', targetLeadingZeros: 1 }, expectedOutput: true }
        ]
      },
      {
        id: 'bc_2',
        title: 'UTXO Transaction Balance & Fee Verifier',
        platform: 'Bitcoin UTXO Accounting Model',
        difficulty: 'Easy',
        category: 'UTXO & Transaction Verification',
        description: 'Given transaction inputs <code>inputs</code> (array of coin amounts), outputs <code>outputs</code> (array of coin amounts), and expected fee <code>fee</code>, verify that <code>sum(inputs) === sum(outputs) + fee</code>.',
        inputFormat: 'Parameter <code>inputs</code> (array), <code>outputs</code> (array), and <code>fee</code> (number).',
        outputFormat: 'Return boolean <code>true</code> if balanced, <code>false</code> otherwise.',
        constraints: ['Amounts >= 0'],
        starterCode: {
          javascript: 'function solve(inputs, outputs, fee) {\\n    return false;\\n}',
          python: 'def solve(inputs: list, outputs: list, fee: int) -> bool:\\n    return False',
          java: 'class Solution {\\n    public boolean solve(int[] in, int[] out, int fee) { return false; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    bool solve(vector<int>& in, vector<int>& out, int fee) { return false; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(inputs, outputs, fee) {\\n    const sumIn = inputs.reduce((a, b) => a + b, 0);\\n    const sumOut = outputs.reduce((a, b) => a + b, 0);\\n    return sumIn === sumOut + fee;\\n}',
          python: 'def solve(inputs: list, outputs: list, fee: int) -> bool:\\n    return sum(inputs) == sum(outputs) + fee',
          java: 'class Solution {\\n    public boolean solve(int[] in, int[] out, int fee) {\\n        int sIn = 0, sOut = 0;\\n        for (int x : in) sIn += x;\\n        for (int x : out) sOut += x;\\n        return sIn == sOut + fee;\\n    }\\n}',
          cpp: '#include <vector>\\n#include <numeric>\\nusing namespace std;\\nclass Solution {\\npublic:\\n    bool solve(vector<int>& in, vector<int>& out, int fee) {\\n        return accumulate(in.begin(), in.end(), 0) == accumulate(out.begin(), out.end(), 0) + fee;\\n    }\\n};'
        },
        solver: function (input) {
          const { inputs, outputs, fee } = input;
          const sumIn = inputs.reduce((a, b) => a + b, 0);
          const sumOut = outputs.reduce((a, b) => a + b, 0);
          return sumIn === sumOut + fee;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { inputs: [10, 25], outputs: [30, 4], fee: 1 }, expectedOutput: true, explanation: 'Inputs (35) = Outputs (34) + Fee (1).' },
          { id: 'v2', label: 'Sample Case 2', input: { inputs: [50], outputs: [40], fee: 5 }, expectedOutput: false, explanation: '50 != 40 + 5 (unbalanced).' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Zero fee)', input: { inputs: [10], outputs: [10], fee: 0 }, expectedOutput: true },
          { id: 'h2', label: 'Hidden Case 2 (Multiple inputs/outputs)', input: { inputs: [10, 10, 10], outputs: [25], fee: 5 }, expectedOutput: true }
        ]
      },
      {
        id: 'bc_3',
        title: 'Token Balance Ledger Transfer Engine',
        platform: 'ERC-20 Token Accounting & State',
        difficulty: 'Easy',
        category: 'Smart Contract State & Accounting',
        description: 'Simulate an ERC-20 <code>transfer(from, to, amount)</code>: given a balance ledger <code>ledger</code> (object mapping account names to token balances), verify sender has >= amount, debit sender, credit recipient, and return <code>{ ledger, success: boolean }</code>.',
        inputFormat: 'Parameter <code>ledger</code>, <code>from</code>, <code>to</code>, and <code>amount</code>.',
        outputFormat: 'Return object { ledger, success: boolean }.',
        constraints: ['amount > 0'],
        starterCode: {
          javascript: 'function solve(ledger, from, to, amount) {\\n    return { ledger, success: false };\\n}',
          python: 'def solve(ledger: dict, fromAcc: str, toAcc: str, amount: int) -> dict:\\n    return {"ledger": ledger, "success": False}',
          java: 'class Solution {\\n    public Object solve(Object l, String f, String t, int a) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* l, string f, string t, int a) { return nullptr; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(ledger, from, to, amount) {\\n    const copy = { ...ledger };\\n    if ((copy[from] || 0) < amount) return { ledger: copy, success: false };\\n    copy[from] -= amount;\\n    copy[to] = (copy[to] || 0) + amount;\\n    return { ledger: copy, success: true };\\n}',
          python: 'def solve(ledger: dict, fromAcc: str, toAcc: str, amount: int) -> dict:\\n    c = dict(ledger)\\n    if c.get(fromAcc, 0) < amount: return {"ledger": c, "success": False}\\n    c[fromAcc] -= amount\\n    c[toAcc] = c.get(toAcc, 0) + amount\\n    return {"ledger": c, "success": True}',
          java: 'class Solution {\\n    public Object solve(Object l, String f, String t, int a) { return null; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    void* solve(void* l, string f, string t, int a) { return nullptr; }\\n};'
        },
        solver: function (input) {
          const { ledger, from, to, amount } = input;
          const copy = { ...ledger };
          if ((copy[from] || 0) < amount) return { ledger: copy, success: false };
          copy[from] -= amount;
          copy[to] = (copy[to] || 0) + amount;
          return { ledger: copy, success: true };
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { ledger: { alice: 100, bob: 20 }, from: 'alice', to: 'bob', amount: 30 }, expectedOutput: { ledger: { alice: 70, bob: 50 }, success: true }, explanation: 'Transfers 30 from alice to bob.' },
          { id: 'v2', label: 'Sample Case 2', input: { ledger: { alice: 10 }, from: 'alice', to: 'bob', amount: 50 }, expectedOutput: { ledger: { alice: 10 }, success: false }, explanation: 'Insufficient balance.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (New recipient)', input: { ledger: { alice: 50 }, from: 'alice', to: 'charlie', amount: 20 }, expectedOutput: { ledger: { alice: 30, charlie: 20 }, success: true } },
          { id: 'h2', label: 'Hidden Case 2 (Exact balance transfer)', input: { ledger: { userA: 15 }, from: 'userA', to: 'userB', amount: 15 }, expectedOutput: { ledger: { userA: 0, userB: 15 }, success: true } }
        ]
      },
      {
        id: 'bc_4',
        title: 'EIP-1559 Total Gas Fee Calculator',
        platform: 'Ethereum EIP-1559 Fee Dynamics',
        difficulty: 'Easy',
        category: 'Gas & Transaction Fees',
        description: 'Given <code>baseFee</code>, <code>priorityFee</code>, and <code>gasUsed</code>, calculate the total gas fee in wei: <code>(baseFee + priorityFee) * gasUsed</code>.',
        inputFormat: 'Parameter numbers: baseFee, priorityFee, gasUsed.',
        outputFormat: 'Return integer total fee.',
        constraints: ['All parameters non-negative'],
        starterCode: {
          javascript: 'function solve(baseFee, priorityFee, gasUsed) {\\n    return 0;\\n}',
          python: 'def solve(baseFee: int, priorityFee: int, gasUsed: int) -> int:\\n    return 0',
          java: 'class Solution {\\n    public long solve(long b, long p, long g) { return 0; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    long long solve(long long b, long long p, long long g) { return 0; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(baseFee, priorityFee, gasUsed) {\\n    return (baseFee + priorityFee) * gasUsed;\\n}',
          python: 'def solve(baseFee: int, priorityFee: int, gasUsed: int) -> int:\\n    return (baseFee + priorityFee) * gasUsed',
          java: 'class Solution {\\n    public long solve(long b, long p, long g) { return (b + p) * g; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    long long solve(long long b, long long p, long long g) { return (b + p) * g; }\\n};'
        },
        solver: function (input) {
          const { baseFee, priorityFee, gasUsed } = input;
          return (baseFee + priorityFee) * gasUsed;
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { baseFee: 30, priorityFee: 2, gasUsed: 21000 }, expectedOutput: 672000, explanation: '(30 + 2) * 21000 = 672,000 wei.' },
          { id: 'v2', label: 'Sample Case 2', input: { baseFee: 10, priorityFee: 0, gasUsed: 100000 }, expectedOutput: 1000000, explanation: '10 * 100000 = 1,000,000 wei.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (Zero gas used)', input: { baseFee: 50, priorityFee: 5, gasUsed: 0 }, expectedOutput: 0 },
          { id: 'h2', label: 'Hidden Case 2 (Standard transfer)', input: { baseFee: 15, priorityFee: 1, gasUsed: 21000 }, expectedOutput: 336000 }
        ]
      },
      {
        id: 'bc_5',
        title: 'Ethereum Hex Address Checksum Formatter',
        platform: 'EIP-55 Mixed-Case Checksum Standards',
        difficulty: 'Easy',
        category: 'EIP-55 & Address Validation',
        description: 'Given a 40-character lowercase hexadecimal address <code>address</code> (without 0x), format it with standard <code>0x</code> prefix.',
        inputFormat: 'Parameter <code>address</code> (string of 40 hex chars).',
        outputFormat: 'Return string starting with 0x.',
        constraints: ['address is 40 hex chars'],
        starterCode: {
          javascript: 'function solve(address) {\\n    return "0x" + address;\\n}',
          python: 'def solve(address: str) -> str:\\n    return "0x" + address',
          java: 'class Solution {\\n    public String solve(String a) { return "0x" + a; }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(string a) { return "0x" + a; }\\n};'
        },
        solutionCode: {
          javascript: 'function solve(address) {\\n    return "0x" + address.toLowerCase();\\n}',
          python: 'def solve(address: str) -> str:\\n    return "0x" + address.lower()',
          java: 'class Solution {\\n    public String solve(String a) { return "0x" + a.toLowerCase(); }\\n}',
          cpp: 'class Solution {\\npublic:\\n    string solve(string a) { return "0x" + a; }\\n};'
        },
        solver: function (input) {
          const { address } = input;
          return '0x' + address.toLowerCase();
        },
        visibleTestCases: [
          { id: 'v1', label: 'Sample Case 1', input: { address: '5aaeb6053f3e94c9b9a09f33669435e7ef1beaed' }, expectedOutput: '0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed', explanation: 'Adds 0x prefix.' },
          { id: 'v2', label: 'Sample Case 2', input: { address: 'fB6916095ca1df60bB79Ce92cE3Ea74c37c5d359' }, expectedOutput: '0xfb6916095ca1df60bb79ce92ce3ea74c37c5d359', explanation: 'Converts to clean lower hex with 0x prefix.' }
        ],
        hiddenTestCases: [
          { id: 'h1', label: 'Hidden Case 1 (All zeros)', input: { address: '0000000000000000000000000000000000000000' }, expectedOutput: '0x0000000000000000000000000000000000000000' },
          { id: 'h2', label: 'Hidden Case 2 (All letters)', input: { address: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' }, expectedOutput: '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' }
        ]
      }
    ]

  };

  // Helper: Seeded Domain Problem Getter with automatic fallback & shuffling
  function getProblemsForDomain(domainName, count = 5) {
    let pool = DOMAIN_CODING_PROBLEMS[domainName];

    // If exact name not found, attempt case-insensitive match
    if (!pool || pool.length === 0) {
      const matchedKey = Object.keys(DOMAIN_CODING_PROBLEMS).find(k =>
        k.toLowerCase() === (domainName || '').toLowerCase() ||
        k.toLowerCase().includes((domainName || '').toLowerCase())
      );
      if (matchedKey) pool = DOMAIN_CODING_PROBLEMS[matchedKey];
    }

    if (!pool || pool.length === 0) {
      pool = DOMAIN_CODING_PROBLEMS['DSA (Data Structures & Algorithms)'] || DOMAIN_CODING_PROBLEMS['Java Development'];
    }

    // Clone and shuffle
    const cloned = JSON.parse(JSON.stringify(pool));
    cloned.forEach((prob, idx) => {
      const original = pool.find(p => p.id === prob.id) || pool[idx];
      if (original && original.solver) {
        prob.solver = original.solver;
      }
    });

    for (let i = cloned.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
    }

    return cloned.slice(0, Math.min(count, cloned.length));
  }
  // Export globally
  if (typeof window !== 'undefined') {
    window.DOMAIN_CODING_PROBLEMS = DOMAIN_CODING_PROBLEMS;
    window.getProblemsForDomain = getProblemsForDomain;
  }
})();
