-- =========================================================================
-- SkillBridge V2 Seed — 18 Standardized Skill Domains, MCQs & Coding Labs
-- =========================================================================

INSERT INTO skill_domains (id, name, category, icon, description) VALUES
('dom_java',       'Java Development',                  'Languages & Core',   'terminal',               'Enterprise OOP, JVM architecture, multithreading, and concurrency'),
('dom_python',     'Python Development',                'Languages & Core',   'code',                   'Modern Python syntax, algorithms, scripting, and data structures'),
('dom_dsa',        'DSA (Data Structures & Algorithms)','Languages & Core',   'account_tree',           'Binary trees, graphs, sorting, and dynamic programming'),
('dom_c',          'C Programming',                     'Languages & Core',   'memory',                 'Pointers, manual memory allocation, and systems architecture'),
('dom_web',        'Web Development',                   'Web & Fullstack',    'language',               'Fullstack architecture, DOM lifecycle, and asynchronous APIs'),
('dom_react',      'React',                             'Web & Fullstack',    'layers',                 'Component lifecycles, hooks, state machines, and virtual DOM'),
('dom_spring',     'Spring Boot',                       'Web & Fullstack',    'dns',                    'RESTful services, dependency injection, and microservices'),
('dom_sql',        'SQL',                               'Web & Fullstack',    'database',               'Complex joins, indexing, query execution plans, and ACID'),
('dom_cloud',      'Cloud Computing',                   'Cloud & DevOps',     'cloud',                  'AWS, Azure, Docker, container orchestration, and serverless'),
('dom_git',        'Git',                               'Cloud & DevOps',     'fork_right',             'Branching strategies, rebase workflows, and version control'),
('dom_qa',         'Software Testing / QA Engineering', 'Cloud & DevOps',     'checklist',              'Unit testing, regression automation, and test coverage'),
('dom_aiml',       'AI/ML Engineering',                 'AI & Emerging Tech', 'psychology',             'Neural networks, loss optimization, and feature engineering'),
('dom_data',       'Data Analytics',                    'AI & Emerging Tech', 'insights',               'Data exploration, statistical modeling, and ETL pipelines'),
('dom_iot',        'IoT & Edge Computing',              'AI & Emerging Tech', 'router',                 'MQTT/CoAP protocols, edge sensors, and MCU firmware'),
('dom_robotics',   'Robotics & Automation',             'AI & Emerging Tech', 'precision_manufacturing','Kinematics, actuator feedback, ROS, and control loops'),
('dom_web3',       'Blockchain / Web3',                 'AI & Emerging Tech', 'token',                  'Smart contracts, consensus mechanisms, and EVM architecture'),
('dom_sec',        'Cybersecurity',                     'Systems & Security', 'security',               'AppSec, vulnerability assessment, cryptography, and defense'),
('dom_uiux',       'UI/UX Design',                      'Systems & Security', 'palette',                'Information architecture, wireframing, and design systems');

-- Java Development MCQs (Sample curated bank; QuestionSelectionService fills up to 20 dynamically if needed)
INSERT INTO mcq_questions (id, domain_id, difficulty, platform_source, question_text, options_json, correct_option_index, explanation) VALUES
('java_e1', 'dom_java', 'EASY',   'SkillBridge Core', 'What does the JVM (Java Virtual Machine) primarily accomplish in the Java execution lifecycle?', '["Compiles Java source code directly to native x86 machine instructions","Executes compiled Java bytecode and manages memory via garbage collection across platforms","Acts as an operating system kernel for enterprise servers","Validates HTML templates in web applications"]', 1, 'The JVM interprets and JIT-compiles Java bytecode (.class files), enforcing the write once, run anywhere paradigm.'),
('java_e2', 'dom_java', 'EASY',   'SkillBridge Core', 'Which access modifier in Java provides the most restrictive access, limiting visibility to the declaring class only?', '["default (package-private)","protected","private","public"]', 2, 'private ensures members are only accessible within the same class declaration.'),
('java_e3', 'dom_java', 'EASY',   'SkillBridge Core', 'What fundamental property applies to String objects in Java?', '["Strings are mutable arrays that expand dynamically","Strings are immutable; any modification creates a new String object","Strings are primitive data types stored exclusively on the call stack","Strings can only contain ASCII characters up to 256 bytes"]', 1, 'Java Strings are immutable for security, thread-safety, and string pool optimization.'),
('java_e4', 'dom_java', 'EASY',   'SkillBridge Core', 'Which collection class in java.util provides resizable array storage with O(1) random access?', '["LinkedList","ArrayList","TreeSet","PriorityQueue"]', 1, 'ArrayList is backed by a contiguous array, providing O(1) indexed access via get(index).'),
('java_m1', 'dom_java', 'MEDIUM', 'SkillBridge Core', 'What is the contract between equals() and hashCode() in Java?', '["If two objects have the same hashCode(), they must be equal via equals()","If two objects are equal via equals(), they must produce the identical hashCode() integer","hashCode() is only called when equals() returns false","There is no formal relationship; they operate independently"]', 1, 'Consistent hashing requires equal objects to produce identical hash codes for HashMaps.'),
('java_m2', 'dom_java', 'MEDIUM', 'SkillBridge Core', 'What does the volatile keyword guarantee when applied to a variable in Java?', '["Atomic increments like i++ without locking","Reads and writes go directly to main memory, ensuring visibility across all threads","The variable is immutable across all thread local storage","The variable is serialized automatically across remote JVM instances"]', 1, 'volatile establishes a happens-before relationship guaranteeing thread visibility.'),
('java_m3', 'dom_java', 'MEDIUM', 'SkillBridge Core', 'How does HashMap resolve hash collisions in Java 8 and later?', '["Linear probing into the next empty array index","Buckets initially use LinkedLists and convert to Red-Black Trees when bucket size reaches 8","Collisions throw ConcurrentModificationException","Secondary hashing into a backup table"]', 1, 'Java 8 treeifies collision buckets when chain length exceeds TREEIFY_THRESHOLD (8).'),
('java_h1', 'dom_java', 'HARD',   'SkillBridge Core', 'In the Double-Checked Locking singleton pattern in Java, why MUST the instance field be declared as volatile?', '["To prevent garbage collection from reclaiming the singleton instance","To prevent instruction reordering where a partially constructed object reference becomes visible to another thread","To ensure the singleton can be serialized across network sockets","To allow multiple JVM classloaders to share the same instance"]', 1, 'Without volatile, reordering can expose a half-initialized object reference.'),
('java_h2', 'dom_java', 'HARD',   'SkillBridge Core', 'What is the difference between ReentrantLock and the intrinsic synchronized keyword in Java?', '["ReentrantLock supports tryLock() with timeout, interruptible lock acquisition, and fair queuing; synchronized does not","synchronized is 10x faster than ReentrantLock under heavy contention","ReentrantLock does not require unlocking in a finally block","synchronized can span across multiple non-nested methods"]', 0, 'ReentrantLock provides timed lock acquisition, multiple Condition queues, and fairness policies.'),

-- Spring Boot MCQs
('sb_e1', 'dom_spring', 'EASY',   'Spring Official', 'Which annotation combines @Configuration, @EnableAutoConfiguration, and @ComponentScan?', '["@SpringApplication","@SpringBootApplication","@EnableSpringBoot","@RestController"]', 1, '@SpringBootApplication is the standard entry-point meta-annotation in Spring Boot.'),
('sb_e2', 'dom_spring', 'EASY',   'Spring Official', 'What is the default scope of a Spring Bean in an ApplicationContext?', '["prototype","request","singleton","session"]', 2, 'Spring beans default to singleton scope (one shared instance per IoC container).'),
('sb_m1', 'dom_spring', 'MEDIUM', 'Spring Official', 'How does @Transactional in Spring Boot ensure ACID atomicity on a service method?', '["By spawning a dedicated OS process for each SQL query","Through AOP proxy interceptors binding a database connection/transaction to ThreadLocal","By caching all writes in JVM heap until shutdown","By disabling foreign key constraints temporarily"]', 1, 'Spring wraps @Transactional beans in a proxy managed by PlatformTransactionManager.'),
('sb_h1', 'dom_spring', 'HARD',   'Spring Official', 'Why does calling an @Transactional method from another method inside the same class bypass transaction management?', '["Spring forbids private transactions","Self-invocation calls this.method() directly, bypassing the Spring AOP proxy wrapper","Transactional only works on static methods","Hibernate flushes automatically before self-calls"]', 1, 'AOP proxies only intercept external calls routed through the proxy reference.'),

-- SQL MCQs
('sql_e1', 'dom_sql', 'EASY',   'PostgreSQL Docs', 'Which SQL clause filters groups created by a GROUP BY statement?', '["WHERE","HAVING","ORDER BY","DISTINCT"]', 1, 'WHERE filters rows before grouping; HAVING filters aggregated groups.'),
('sql_m1', 'dom_sql', 'MEDIUM', 'PostgreSQL Docs', 'What does the I (Isolation) in ACID database transactions guarantee?', '["Data is encrypted at rest on disk","Concurrent transactions execute without interfering or exposing dirty uncommitted state","All tables must have integer primary keys","Backups run automatically every hour"]', 1, 'Isolation prevents phenomena like dirty reads, non-repeatable reads, and phantom reads.'),
('sql_h1', 'dom_sql', 'HARD',   'PostgreSQL Docs', 'Why can a B-Tree composite index on (department, salary) accelerate a filter on department alone, but not salary alone?', '["B-Tree indexes only store string columns","Composite B-Tree keys are ordered leftmost-prefix first; without department, salary values are scattered","PostgreSQL ignores integer columns in composite indexes","Composite indexes require HASH partitioning"]', 1, 'Leftmost prefix rule requires leading index columns to narrow the B-Tree search range.');

-- Curated Coding Problems for Java Development (2 Easy, 2 Medium, 1 Hard) + Test Cases (3 Visible + 3 Hidden each)
INSERT INTO coding_problems (id, domain_id, difficulty, category, platform_source, title, description_html, input_format, output_format, constraints_json, starter_code_json, solution_code_json) VALUES
('cp_java_1', 'dom_java', 'EASY', 'Multithreading & Buffers', 'JVM Concurrency',
 'Thread-Safe Circular Buffer Queue',
 'Implement a bounded ring buffer that processes a sequence of values with capacity <code>capacity</code>. Return active elements in FIFO order (evicting oldest on overflow).',
 'capacity (int), items (int[])',
 'int[] representing active buffer contents',
 '["1 <= capacity <= 100","0 <= items.length <= 1000"]',
 '{"javascript":"function solve(capacity, items) {\n    return [];\n}","python":"def solve(capacity: int, items: list) -> list:\n    return []","java":"class Solution {\n    public int[] solve(int capacity, int[] items) {\n        return new int[]{};\n    }\n}","cpp":"#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(int capacity, vector<int>& items) {\n        return {};\n    }\n};"}',
 '{"javascript":"function solve(capacity, items) {\n    const buf = [];\n    for (const x of items) {\n        if (buf.length >= capacity) buf.shift();\n        buf.push(x);\n    }\n    return buf;\n}","python":"def solve(capacity: int, items: list) -> list:\n    buf = []\n    for x in items:\n        if len(buf) >= capacity:\n            buf.pop(0)\n        buf.append(x)\n    return buf","java":"class Solution {\n    public int[] solve(int capacity, int[] items) {\n        java.util.LinkedList<Integer> list = new java.util.LinkedList<>();\n        for (int x : items) {\n            if (list.size() >= capacity) list.removeFirst();\n            list.add(x);\n        }\n        return list.stream().mapToInt(i -> i).toArray();\n    }\n}"}'
),
('cp_java_2', 'dom_java', 'EASY', 'Collections & Arrays', 'Java Core Lab',
 'Unique Sorted Elements Filter',
 'Given an array of integers <code>nums</code>, return a sorted array containing each unique value once in ascending order.',
 'nums (int[])',
 'Sorted int[] of unique values',
 '["0 <= nums.length <= 10000"]',
 '{"javascript":"function solve(nums) {\n    return [];\n}","python":"def solve(nums: list) -> list:\n    return []","java":"class Solution {\n    public int[] solve(int[] nums) {\n        return new int[]{};\n    }\n}"}',
 '{"javascript":"function solve(nums) {\n    return Array.from(new Set(nums)).sort((a, b) => a - b);\n}","python":"def solve(nums: list) -> list:\n    return sorted(set(nums))","java":"class Solution {\n    public int[] solve(int[] nums) {\n        return java.util.Arrays.stream(nums).distinct().sorted().toArray();\n    }\n}"}'
),
('cp_java_3', 'dom_java', 'MEDIUM', 'Hash Maps & Aggregation', 'Java Streams Lab',
 'Department Spend Aggregator',
 'Given a list of <code>[department, amount]</code> pairs, compute total spend per department sorted alphabetically by department name.',
 'records ([string, int][])',
 'Sorted list of [department, total]',
 '["1 <= records.length <= 1000"]',
 '{"javascript":"function solve(records) {\n    return [];\n}","python":"def solve(records: list) -> list:\n    return []"}',
 '{"javascript":"function solve(records) {\n    const m = {};\n    for (const [d, a] of records) m[d] = (m[d] || 0) + a;\n    return Object.keys(m).sort().map(k => [k, m[k]]);\n}","python":"def solve(records: list) -> list:\n    m = {}\n    for d, a in records:\n        m[d] = m.get(d, 0) + a\n    return sorted([[k, v] for k, v in m.items()])"}'
),
('cp_java_4', 'dom_java', 'MEDIUM', 'Intervals & Scheduling', 'Enterprise Concurrency',
 'Merge Overlapping Maintenance Windows',
 'Given an array of intervals <code>[[start, end], ...]</code>, merge all overlapping intervals and return the sorted non-overlapping intervals.',
 'intervals (int[][])',
 'Merged sorted int[][]',
 '["1 <= intervals.length <= 1000"]',
 '{"javascript":"function solve(intervals) {\n    return [];\n}","python":"def solve(intervals: list) -> list:\n    return []"}',
 '{"javascript":"function solve(intervals) {\n    if (!intervals.length) return [];\n    const arr = intervals.slice().sort((a, b) => a[0] - b[0]);\n    const res = [arr[0].slice()];\n    for (let i = 1; i < arr.length; i++) {\n        const last = res[res.length - 1];\n        if (arr[i][0] <= last[1]) last[1] = Math.max(last[1], arr[i][1]);\n        else res.push(arr[i].slice());\n    }\n    return res;\n}","python":"def solve(intervals: list) -> list:\n    if not intervals: return []\n    arr = sorted(intervals, key=lambda x: x[0])\n    res = [arr[0][:]]\n    for s, e in arr[1:]:\n        if s <= res[-1][1]: res[-1][1] = max(res[-1][1], e)\n        else: res.append([s, e])\n    return res"}'
),
('cp_java_5', 'dom_java', 'HARD', 'Cache Design', 'JVM Systems Architecture',
 'LRU Cache Operation Simulator',
 'Simulate an LRU Cache of given <code>capacity</code> over operations <code>[["put", k, v], ["get", k]]</code>. Return an array of results for every <code>get</code> operation (-1 if absent).',
 'capacity (int), ops (array)',
 'int[] results of get operations',
 '["1 <= capacity <= 100","1 <= ops.length <= 1000"]',
 '{"javascript":"function solve(capacity, ops) {\n    return [];\n}","python":"def solve(capacity: int, ops: list) -> list:\n    return []"}',
 '{"javascript":"function solve(capacity, ops) {\n    const map = new Map();\n    const out = [];\n    for (const op of ops) {\n        if (op[0] === \"get\") {\n            if (!map.has(op[1])) { out.push(-1); }\n            else { const v = map.get(op[1]); map.delete(op[1]); map.set(op[1], v); out.push(v); }\n        } else {\n            if (map.has(op[1])) map.delete(op[1]);\n            else if (map.size >= capacity) map.delete(map.keys().next().value);\n            map.set(op[1], op[2]);\n        }\n    }\n    return out;\n}","python":"def solve(capacity: int, ops: list) -> list:\n    from collections import OrderedDict\n    od = OrderedDict()\n    out = []\n    for op in ops:\n        if op[0] == \"get\":\n            if op[1] not in od: out.append(-1)\n            else:\n                od.move_to_end(op[1])\n                out.append(od[op[1]])\n        else:\n            if op[1] in od: od.move_to_end(op[1])\n            elif len(od) >= capacity: od.popitem(last=False)\n            od[op[1]] = op[2]\n    return out"}'
);

-- 3 Visible + 3 Hidden Test Cases per Problem
INSERT INTO coding_test_cases (id, problem_id, label, is_hidden, input_json, expected_output_json, explanation) VALUES
('tc_j1_v1', 'cp_java_1', 'Example 1', FALSE, '{"capacity":3,"items":[1,2,3,4]}',       '[2,3,4]',   '1 evicted on overflow.'),
('tc_j1_v2', 'cp_java_1', 'Example 2', FALSE, '{"capacity":2,"items":[10]}',            '[10]',      'Within capacity.'),
('tc_j1_v3', 'cp_java_1', 'Example 3', FALSE, '{"capacity":2,"items":[5,6]}',           '[5,6]',     'Exact fit.'),
('tc_j1_h1', 'cp_java_1', 'Hidden 1',  TRUE,  '{"capacity":4,"items":[5,6,7,8]}',       '[5,6,7,8]', NULL),
('tc_j1_h2', 'cp_java_1', 'Hidden 2',  TRUE,  '{"capacity":2,"items":[1,2,3,4,5,6]}',   '[5,6]',     NULL),
('tc_j1_h3', 'cp_java_1', 'Hidden 3',  TRUE,  '{"capacity":1,"items":[9,8,7]}',         '[7]',       NULL),

('tc_j2_v1', 'cp_java_2', 'Example 1', FALSE, '{"nums":[3,1,2,3,1]}', '[1,2,3]', 'Deduplicates and sorts.'),
('tc_j2_v2', 'cp_java_2', 'Example 2', FALSE, '{"nums":[5]}',         '[5]',     'Single element.'),
('tc_j2_v3', 'cp_java_2', 'Example 3', FALSE, '{"nums":[]}',          '[]',      'Empty array.'),
('tc_j2_h1', 'cp_java_2', 'Hidden 1',  TRUE,  '{"nums":[-2,0,-2,5,3]}','[-2,0,3,5]', NULL),
('tc_j2_h2', 'cp_java_2', 'Hidden 2',  TRUE,  '{"nums":[7,7,7,7]}',   '[7]',        NULL),
('tc_j2_h3', 'cp_java_2', 'Hidden 3',  TRUE,  '{"nums":[10,2,8,4]}',  '[2,4,8,10]', NULL),

('tc_j3_v1', 'cp_java_3', 'Example 1', FALSE, '{"records":[["Eng",100],["HR",50],["Eng",200]]}', '[["Eng",300],["HR",50]]', 'Aggregates Eng.'),
('tc_j3_v2', 'cp_java_3', 'Example 2', FALSE, '{"records":[["Sales",400],["Design",150]]}',      '[["Design",150],["Sales",400]]', 'Alphabetical order.'),
('tc_j3_v3', 'cp_java_3', 'Example 3', FALSE, '{"records":[["Ops",10]]}',                        '[["Ops",10]]', 'Single entry.'),
('tc_j3_h1', 'cp_java_3', 'Hidden 1',  TRUE,  '{"records":[["Ops",10],["Ops",20],["Ops",30]]}',  '[["Ops",60]]', NULL),
('tc_j3_h2', 'cp_java_3', 'Hidden 2',  TRUE,  '{"records":[["Z",1],["A",2],["M",3]]}',           '[["A",2],["M",3],["Z",1]]', NULL),
('tc_j3_h3', 'cp_java_3', 'Hidden 3',  TRUE,  '{"records":[["QA",0],["QA",45]]}',               '[["QA",45]]', NULL),

('tc_j4_v1', 'cp_java_4', 'Example 1', FALSE, '{"intervals":[[1,3],[2,6],[8,10]]}', '[[1,6],[8,10]]', '[1,3] and [2,6] merge.'),
('tc_j4_v2', 'cp_java_4', 'Example 2', FALSE, '{"intervals":[[1,4],[4,5]]}',        '[[1,5]]',        'Touching boundary merges.'),
('tc_j4_v3', 'cp_java_4', 'Example 3', FALSE, '{"intervals":[[5,7]]}',              '[[5,7]]',        'Single interval.'),
('tc_j4_h1', 'cp_java_4', 'Hidden 1',  TRUE,  '{"intervals":[[6,8],[1,9],[2,4]]}',  '[[1,9]]',        NULL),
('tc_j4_h2', 'cp_java_4', 'Hidden 2',  TRUE,  '{"intervals":[[1,2],[3,4],[5,6]]}',  '[[1,2],[3,4],[5,6]]', NULL),
('tc_j4_h3', 'cp_java_4', 'Hidden 3',  TRUE,  '{"intervals":[[2,3],[1,4]]}',        '[[1,4]]',        NULL),

('tc_j5_v1', 'cp_java_5', 'Example 1', FALSE, '{"capacity":2,"ops":[["put",1,10],["put",2,20],["get",1],["put",3,30],["get",2]]}', '[10,-1]', 'Key 2 evicted.'),
('tc_j5_v2', 'cp_java_5', 'Example 2', FALSE, '{"capacity":1,"ops":[["put",1,5],["put",2,6],["get",1],["get",2]]}',              '[-1,6]',  'Capacity 1 eviction.'),
('tc_j5_v3', 'cp_java_5', 'Example 3', FALSE, '{"capacity":2,"ops":[["get",9]]}',                                                '[-1]',    'Miss returns -1.'),
('tc_j5_h1', 'cp_java_5', 'Hidden 1',  TRUE,  '{"capacity":2,"ops":[["put",1,1],["put",1,99],["get",1]]}',                       '[99]',    NULL),
('tc_j5_h2', 'cp_java_5', 'Hidden 2',  TRUE,  '{"capacity":2,"ops":[["put",1,1],["put",2,2],["get",1],["put",3,3],["get",1],["get",3]]}', '[1,1,3]', NULL),
('tc_j5_h3', 'cp_java_5', 'Hidden 3',  TRUE,  '{"capacity":3,"ops":[["put",1,10],["put",2,20],["put",3,30],["get",2],["put",4,40],["get",1]]}', '[20,-1]', NULL);
