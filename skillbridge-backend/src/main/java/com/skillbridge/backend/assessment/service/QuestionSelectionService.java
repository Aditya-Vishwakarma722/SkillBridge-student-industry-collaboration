package com.skillbridge.backend.assessment.service;

import com.skillbridge.backend.assessment.entity.CodingProblem;
import com.skillbridge.backend.assessment.entity.CodingTestCase;
import com.skillbridge.backend.assessment.entity.McqQuestion;
import com.skillbridge.backend.assessment.entity.SeenAssessmentItem;
import com.skillbridge.backend.assessment.entity.SkillDomain;
import com.skillbridge.backend.assessment.repository.CodingProblemRepository;
import com.skillbridge.backend.assessment.repository.CodingTestCaseRepository;
import com.skillbridge.backend.assessment.repository.McqQuestionRepository;
import com.skillbridge.backend.assessment.repository.SeenAssessmentItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

@Service
public class QuestionSelectionService {

    public static final int TARGET_MCQ_COUNT = 20;
    public static final int EASY_CODING_COUNT = 2;
    public static final int MEDIUM_CODING_COUNT = 2;
    public static final int HARD_CODING_COUNT = 1;

    private final McqQuestionRepository mcqRepository;
    private final CodingProblemRepository codingProblemRepository;
    private final CodingTestCaseRepository testCaseRepository;
    private final SeenAssessmentItemRepository seenRepository;
    private final ObjectMapper objectMapper;
    private final Random random = new SecureRandom();

    public QuestionSelectionService(McqQuestionRepository mcqRepository,
                                    CodingProblemRepository codingProblemRepository,
                                    CodingTestCaseRepository testCaseRepository,
                                    SeenAssessmentItemRepository seenRepository,
                                    ObjectMapper objectMapper) {
        this.mcqRepository = mcqRepository;
        this.codingProblemRepository = codingProblemRepository;
        this.testCaseRepository = testCaseRepository;
        this.seenRepository = seenRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public SelectedExamItems selectForAttempt(String studentId, SkillDomain domain) {
        SeenAssessmentItem seen = seenRepository.findByStudentIdAndDomainNameIgnoreCase(studentId, domain.getName())
                .orElseGet(() -> {
                    SeenAssessmentItem item = new SeenAssessmentItem();
                    item.setId("seen_" + UUID.randomUUID().toString().substring(0, 8));
                    item.setStudentId(studentId);
                    item.setDomainName(domain.getName());
                    item.setSeenMcqIdsJson("[]");
                    item.setSeenCodingIdsJson("[]");
                    item.setAttemptsCount(0);
                    return item;
                });

        Set<String> seenMcqIds = new LinkedHashSet<>(readIdList(seen.getSeenMcqIdsJson()));
        Set<String> seenCodingIds = new LinkedHashSet<>(readIdList(seen.getSeenCodingIdsJson()));

        List<McqQuestion> selectedMcqs = selectMcqs(domain, seenMcqIds);
        List<CodingProblem> selectedCoding = selectCodingProblems(domain, seenCodingIds);

        for (McqQuestion q : selectedMcqs) {
            seenMcqIds.add(q.getId());
        }
        for (CodingProblem p : selectedCoding) {
            seenCodingIds.add(p.getId());
        }

        seen.setSeenMcqIdsJson(objectMapper.writeValueAsString(seenMcqIds));
        seen.setSeenCodingIdsJson(objectMapper.writeValueAsString(seenCodingIds));
        seen.setAttemptsCount(seen.getAttemptsCount() + 1);
        seenRepository.save(seen);

        return new SelectedExamItems(selectedMcqs, selectedCoding);
    }

    private List<McqQuestion> selectMcqs(SkillDomain domain, Set<String> seenMcqIds) {
        List<McqQuestion> domainMcqs = new ArrayList<>(mcqRepository.findByDomainId(domain.getId()));
        List<McqQuestion> unseen = new ArrayList<>(domainMcqs.stream()
                .filter(q -> !seenMcqIds.contains(q.getId()))
                .toList());
        Collections.shuffle(unseen, random);

        List<McqQuestion> chosen = new ArrayList<>();
        for (McqQuestion q : unseen) {
            if (chosen.size() >= TARGET_MCQ_COUNT) break;
            chosen.add(q);
        }

        int needed = TARGET_MCQ_COUNT - chosen.size();
        for (int i = 0; i < needed; i++) {
            McqQuestion generated = generateDynamicMcq(domain, i + 1 + seenMcqIds.size());
            chosen.add(mcqRepository.save(generated));
        }

        return chosen;
    }

    private List<CodingProblem> selectCodingProblems(SkillDomain domain, Set<String> seenCodingIds) {
        List<CodingProblem> domainProblems = codingProblemRepository.findByDomainId(domain.getId());
        if (domainProblems.size() < 5) {
            ensureDomainCodingBank(domain);
            domainProblems = codingProblemRepository.findByDomainId(domain.getId());
        }

        List<CodingProblem> picked = new ArrayList<>();
        picked.addAll(pickByDifficulty(domainProblems, "EASY", EASY_CODING_COUNT, seenCodingIds, picked));
        picked.addAll(pickByDifficulty(domainProblems, "MEDIUM", MEDIUM_CODING_COUNT, seenCodingIds, picked));
        picked.addAll(pickByDifficulty(domainProblems, "HARD", HARD_CODING_COUNT, seenCodingIds, picked));
        return picked;
    }

    private List<CodingProblem> pickByDifficulty(List<CodingProblem> pool,
                                                 String difficulty,
                                                 int count,
                                                 Set<String> seenCodingIds,
                                                 List<CodingProblem> alreadyPicked) {
        Set<String> pickedIds = new LinkedHashSet<>();
        alreadyPicked.forEach(p -> pickedIds.add(p.getId()));

        List<CodingProblem> unseenDiff = new ArrayList<>(pool.stream()
                .filter(p -> difficulty.equalsIgnoreCase(p.getDifficulty()))
                .filter(p -> !seenCodingIds.contains(p.getId()) && !pickedIds.contains(p.getId()))
                .toList());
        Collections.shuffle(unseenDiff, random);

        List<CodingProblem> result = new ArrayList<>();
        for (CodingProblem p : unseenDiff) {
            if (result.size() >= count) break;
            result.add(p);
            pickedIds.add(p.getId());
        }

        if (result.size() < count) {
            List<CodingProblem> fallback = new ArrayList<>(pool.stream()
                    .filter(p -> difficulty.equalsIgnoreCase(p.getDifficulty()))
                    .filter(p -> !pickedIds.contains(p.getId()))
                    .toList());
            Collections.shuffle(fallback, random);
            for (CodingProblem p : fallback) {
                if (result.size() >= count) break;
                result.add(p);
                pickedIds.add(p.getId());
            }
        }

        if (result.size() < count) {
            List<CodingProblem> anyPool = new ArrayList<>(pool.stream()
                    .filter(p -> !pickedIds.contains(p.getId()))
                    .toList());
            Collections.shuffle(anyPool, random);
            for (CodingProblem p : anyPool) {
                if (result.size() >= count) break;
                result.add(p);
                pickedIds.add(p.getId());
            }
        }
        return result;
    }

    private McqQuestion generateDynamicMcq(SkillDomain domain, int variant) {
        int a = 2 + random.nextInt(7);
        int b = 10 + random.nextInt(15);
        int step = 2 + random.nextInt(4);
        int mod = 3 + random.nextInt(4);
        List<Integer> nums = List.of(a, a + step, a + step * 2, b, b + step);
        int sum = nums.stream().filter(x -> x % mod != 0).mapToInt(x -> x * 2).sum();

        String diff = switch (variant % 3) {
            case 0 -> "HARD";
            case 1 -> "EASY";
            default -> "MEDIUM";
        };

        String domainName = domain.getName();
        String questionText;
        String explanation;
        List<String> options;
        int correctIndex;

        if ("SQL".equalsIgnoreCase(domainName) || "Data Analytics".equalsIgnoreCase(domainName)) {
            int nonNullCount = 4;
            int totalRows = 5;
            int distinctCount = 3;
            options = List.of(String.valueOf(totalRows), String.valueOf(nonNullCount), String.valueOf(distinctCount), "0");
            correctIndex = 1;
            questionText = String.format(
                    "Given column scores = [%d, %d, %d, %d, NULL] in a 5-row %s table, what does SELECT COUNT(scores) FROM exam_results; return?",
                    a * 10, b * 10, b * 10, (b + step) * 10, domainName);
            explanation = "COUNT(column) ignores NULL values per ANSI SQL, returning 4 non-null entries.";
        } else if ("Cloud Computing".equalsIgnoreCase(domainName) || "Cybersecurity".equalsIgnoreCase(domainName)) {
            int cidr = 24 + (variant % 5);
            int total = 1 << (32 - cidr);
            int usable = total - 2;
            options = List.of(
                    usable + " usable host IPs",
                    total + " usable host IPs",
                    (usable - 2) + " usable host IPs",
                    (cidr * 2) + " usable host IPs"
            );
            correctIndex = 0;
            questionText = String.format(
                    "[%s] In standard IPv4 subnetting (excluding network & broadcast addresses), how many usable host addresses exist in a /%d CIDR block?",
                    domainName, cidr);
            explanation = String.format("With %d host bits, 2^%d - 2 = %d usable host IPv4 addresses.", 32 - cidr, 32 - cidr, usable);
        } else {
            List<String> rawOptions = new ArrayList<>(List.of(
                    String.valueOf(sum),
                    String.valueOf(sum + step * 2),
                    String.valueOf(Math.max(1, sum - a * 2)),
                    String.valueOf(nums.stream().mapToInt(Integer::intValue).sum())
            ));
            String correctStr = rawOptions.get(0);
            Collections.shuffle(rawOptions, random);
            correctIndex = rawOptions.indexOf(correctStr);
            options = rawOptions;
            questionText = String.format(
                    "[%s Trace #%d] Given nums = %s, compute the sum of (x * 2) for every element where (x %% %d != 0).",
                    domainName, variant, nums, mod);
            explanation = String.format("Elements not divisible by %d are doubled and summed, yielding %d.", mod, sum);
        }

        McqQuestion mcq = new McqQuestion();
        mcq.setId("mcq_dyn_" + UUID.randomUUID().toString().substring(0, 8));
        mcq.setDomainId(domain.getId());
        mcq.setDifficulty(diff);
        mcq.setPlatformSource("SkillBridge Dynamic Engine (" + domainName + ")");
        mcq.setQuestionText(questionText);
        mcq.setOptionsJson(objectMapper.writeValueAsString(options));
        mcq.setCorrectOptionIndex(correctIndex);
        mcq.setExplanation(explanation);
        return mcq;
    }

    private void ensureDomainCodingBank(SkillDomain domain) {
        List<CodingProblem> existing = codingProblemRepository.findByDomainId(domain.getId());
        long easy = existing.stream().filter(p -> "EASY".equalsIgnoreCase(p.getDifficulty())).count();
        long med = existing.stream().filter(p -> "MEDIUM".equalsIgnoreCase(p.getDifficulty())).count();
        long hard = existing.stream().filter(p -> "HARD".equalsIgnoreCase(p.getDifficulty())).count();

        if (easy < 2) {
            for (long i = easy; i < 2; i++) {
                seedStandardCodingProblem(domain, "EASY", (int) i + 1);
            }
        }
        if (med < 2) {
            for (long i = med; i < 2; i++) {
                seedStandardCodingProblem(domain, "MEDIUM", (int) i + 1);
            }
        }
        if (hard < 1) {
            seedStandardCodingProblem(domain, "HARD", 1);
        }
    }

    private void seedStandardCodingProblem(SkillDomain domain, String difficulty, int slot) {
        String pid = "cp_" + domain.getId().replace("dom_", "") + "_" + difficulty.toLowerCase(Locale.ROOT) + "_" + slot;
        if (codingProblemRepository.existsById(pid)) return;

        CodingProblem p = new CodingProblem();
        p.setId(pid);
        p.setDomainId(domain.getId());
        p.setDifficulty(difficulty);
        p.setCategory(domain.getCategory());
        p.setPlatformSource(domain.getName() + " Lab");

        Map<String, String> starter = Map.of(
                "javascript", "function solve(nums) {\n    return [];\n}",
                "python", "def solve(nums: list) -> list:\n    return []",
                "java", "class Solution {\n    public int[] solve(int[] nums) {\n        return new int[]{};\n    }\n}"
        );

        if ("EASY".equals(difficulty) && slot == 1) {
            p.setTitle(domain.getName() + ": Positive Threshold Filter");
            p.setDescriptionHtml("Given an integer array <code>nums</code>, return all elements strictly greater than 0 in their original order.");
            p.setInputFormat("nums (int[])");
            p.setOutputFormat("int[] containing positive elements");
            p.setStarterCodeJson(objectMapper.writeValueAsString(starter));
            p.setSolutionCodeJson(objectMapper.writeValueAsString(Map.of(
                    "javascript", "function solve(nums) {\n    return nums.filter(x => x > 0);\n}",
                    "python", "def solve(nums: list) -> list:\n    return [x for x in nums if x > 0]",
                    "java", "class Solution {\n    public int[] solve(int[] nums) {\n        return java.util.Arrays.stream(nums).filter(x -> x > 0).toArray();\n    }\n}"
            )));
            p.setConstraintsJson("[\"0 <= nums.length <= 1000\"]");
            codingProblemRepository.save(p);
            saveSixCases(pid, List.of(
                    new CaseSeed("Example 1", false, "{\"nums\":[-1,2,0,4]}", "[2,4]", "Filters positive entries."),
                    new CaseSeed("Example 2", false, "{\"nums\":[-5,-2]}", "[]", "No positives."),
                    new CaseSeed("Example 3", false, "{\"nums\":[7,8]}", "[7,8]", "All positive."),
                    new CaseSeed("Hidden 1", true, "{\"nums\":[0,0,1]}", "[1]", null),
                    new CaseSeed("Hidden 2", true, "{\"nums\":[]}", "[]", null),
                    new CaseSeed("Hidden 3", true, "{\"nums\":[3,-4,5,-6,9]}", "[3,5,9]", null)
            ));
        } else if ("EASY".equals(difficulty)) {
            p.setTitle(domain.getName() + ": Unique Sorted Deduplication");
            p.setDescriptionHtml("Given an integer array <code>nums</code>, return a sorted array of distinct values.");
            p.setInputFormat("nums (int[])");
            p.setOutputFormat("Sorted unique int[]");
            p.setStarterCodeJson(objectMapper.writeValueAsString(starter));
            p.setSolutionCodeJson(objectMapper.writeValueAsString(Map.of(
                    "javascript", "function solve(nums) {\n    return Array.from(new Set(nums)).sort((a, b) => a - b);\n}",
                    "python", "def solve(nums: list) -> list:\n    return sorted(set(nums))",
                    "java", "class Solution {\n    public int[] solve(int[] nums) {\n        return java.util.Arrays.stream(nums).distinct().sorted().toArray();\n    }\n}"
            )));
            p.setConstraintsJson("[\"0 <= nums.length <= 1000\"]");
            codingProblemRepository.save(p);
            saveSixCases(pid, List.of(
                    new CaseSeed("Example 1", false, "{\"nums\":[3,1,2,3,1]}", "[1,2,3]", "Sorted unique."),
                    new CaseSeed("Example 2", false, "{\"nums\":[5]}", "[5]", "Single item."),
                    new CaseSeed("Example 3", false, "{\"nums\":[]}", "[]", "Empty."),
                    new CaseSeed("Hidden 1", true, "{\"nums\":[-2,0,-2,5,3]}", "[-2,0,3,5]", null),
                    new CaseSeed("Hidden 2", true, "{\"nums\":[7,7,7]}", "[7]", null),
                    new CaseSeed("Hidden 3", true, "{\"nums\":[9,4,6,4]}", "[4,6,9]", null)
            ));
        } else if ("MEDIUM".equals(difficulty) && slot == 1) {
            p.setTitle(domain.getName() + ": Running Prefix Sum");
            p.setDescriptionHtml("Given an integer array <code>nums</code>, return the running prefix sum array.");
            p.setInputFormat("nums (int[])");
            p.setOutputFormat("int[] prefix sums");
            p.setStarterCodeJson(objectMapper.writeValueAsString(starter));
            p.setSolutionCodeJson(objectMapper.writeValueAsString(Map.of(
                    "javascript", "function solve(nums) {\n    let s = 0;\n    return nums.map(x => (s += x));\n}",
                    "python", "def solve(nums: list) -> list:\n    s = 0\n    out = []\n    for x in nums:\n        s += x\n        out.append(s)\n    return out",
                    "java", "class Solution {\n    public int[] solve(int[] nums) {\n        int[] res = new int[nums.length];\n        int s = 0;\n        for (int i = 0; i < nums.length; i++) { s += nums[i]; res[i] = s; }\n        return res;\n    }\n}"
            )));
            p.setConstraintsJson("[\"0 <= nums.length <= 1000\"]");
            codingProblemRepository.save(p);
            saveSixCases(pid, List.of(
                    new CaseSeed("Example 1", false, "{\"nums\":[1,2,3,4]}", "[1,3,6,10]", "Cumulative sums."),
                    new CaseSeed("Example 2", false, "{\"nums\":[5,-2,3]}", "[5,3,6]", "Handles negatives."),
                    new CaseSeed("Example 3", false, "{\"nums\":[]}", "[]", "Empty."),
                    new CaseSeed("Hidden 1", true, "{\"nums\":[10]}", "[10]", null),
                    new CaseSeed("Hidden 2", true, "{\"nums\":[2,2,2,2]}", "[2,4,6,8]", null),
                    new CaseSeed("Hidden 3", true, "{\"nums\":[-1,-2,-3]}", "[-1,-3,-6]", null)
            ));
        } else if ("MEDIUM".equals(difficulty)) {
            p.setTitle(domain.getName() + ": Frequency Top-K Elements");
            p.setDescriptionHtml("Given an integer array <code>nums</code>, return elements sorted by descending value after squaring each element.");
            p.setInputFormat("nums (int[])");
            p.setOutputFormat("int[] squared sorted descending");
            p.setStarterCodeJson(objectMapper.writeValueAsString(starter));
            p.setSolutionCodeJson(objectMapper.writeValueAsString(Map.of(
                    "javascript", "function solve(nums) {\n    return nums.map(x => x * x).sort((a, b) => b - a);\n}",
                    "python", "def solve(nums: list) -> list:\n    return sorted([x * x for x in nums], reverse=True)",
                    "java", "class Solution {\n    public int[] solve(int[] nums) {\n        return java.util.Arrays.stream(nums).map(x -> x * x).boxed().sorted(java.util.Comparator.reverseOrder()).mapToInt(i -> i).toArray();\n    }\n}"
            )));
            p.setConstraintsJson("[\"0 <= nums.length <= 1000\"]");
            codingProblemRepository.save(p);
            saveSixCases(pid, List.of(
                    new CaseSeed("Example 1", false, "{\"nums\":[-3,1,2]}", "[9,4,1]", "Squared descending."),
                    new CaseSeed("Example 2", false, "{\"nums\":[0,4]}", "[16,0]", "Zero and 4."),
                    new CaseSeed("Example 3", false, "{\"nums\":[]}", "[]", "Empty."),
                    new CaseSeed("Hidden 1", true, "{\"nums\":[-5,2]}", "[25,4]", null),
                    new CaseSeed("Hidden 2", true, "{\"nums\":[3,3]}", "[9,9]", null),
                    new CaseSeed("Hidden 3", true, "{\"nums\":[1,-2,3,-4]}", "[16,9,4,1]", null)
            ));
        } else {
            p.setTitle(domain.getName() + ": Bounded Sliding Window Maximum");
            p.setDescriptionHtml("Given an array <code>nums</code> and window size <code>k</code>, return the maximum value of each contiguous window of length <code>k</code>.");
            p.setInputFormat("nums (int[]), k (int)");
            p.setOutputFormat("int[] of window maximums");
            p.setStarterCodeJson(objectMapper.writeValueAsString(Map.of(
                    "javascript", "function solve(nums, k) {\n    return [];\n}",
                    "python", "def solve(nums: list, k: int) -> list:\n    return []",
                    "java", "class Solution {\n    public int[] solve(int[] nums, int k) {\n        return new int[]{};\n    }\n}"
            )));
            p.setSolutionCodeJson(objectMapper.writeValueAsString(Map.of(
                    "javascript", "function solve(nums, k) {\n    if (!nums.length || k <= 0) return [];\n    const res = [];\n    for (let i = 0; i <= nums.length - k; i++) {\n        res.push(Math.max(...nums.slice(i, i + k)));\n    }\n    return res;\n}",
                    "python", "def solve(nums: list, k: int) -> list:\n    if not nums or k <= 0: return []\n    return [max(nums[i:i+k]) for i in range(len(nums) - k + 1)]",
                    "java", "class Solution {\n    public int[] solve(int[] nums, int k) {\n        if (nums.length == 0 || k <= 0) return new int[]{};\n        int[] res = new int[nums.length - k + 1];\n        for (int i = 0; i <= nums.length - k; i++) {\n            int mx = nums[i];\n            for (int j = i + 1; j < i + k; j++) mx = Math.max(mx, nums[j]);\n            res[i] = mx;\n        }\n        return res;\n    }\n}"
            )));
            p.setConstraintsJson("[\"1 <= k <= nums.length <= 1000\"]");
            codingProblemRepository.save(p);
            saveSixCases(pid, List.of(
                    new CaseSeed("Example 1", false, "{\"nums\":[1,3,-1,-3,5,3,6,7],\"k\":3}", "[3,3,5,5,6,7]", "Sliding window max."),
                    new CaseSeed("Example 2", false, "{\"nums\":[4,2],\"k\":2}", "[4]", "Single window."),
                    new CaseSeed("Example 3", false, "{\"nums\":[9,11],\"k\":1}", "[9,11]", "Window size 1."),
                    new CaseSeed("Hidden 1", true, "{\"nums\":[5,4,3,2,1],\"k\":2}", "[5,4,3,2]", null),
                    new CaseSeed("Hidden 2", true, "{\"nums\":[1,2,3,4,5],\"k\":3}", "[3,4,5]", null),
                    new CaseSeed("Hidden 3", true, "{\"nums\":[7,2,4],\"k\":2}", "[7,4]", null)
            ));
        }
    }

    private void saveSixCases(String problemId, List<CaseSeed> seeds) {
        int idx = 1;
        for (CaseSeed s : seeds) {
            CodingTestCase tc = new CodingTestCase();
            tc.setId("tc_" + problemId + "_" + idx++);
            tc.setProblemId(problemId);
            tc.setLabel(s.label);
            tc.setHidden(s.hidden);
            tc.setInputJson(s.inputJson);
            tc.setExpectedOutputJson(s.expectedOutputJson);
            tc.setExplanation(s.explanation);
            testCaseRepository.save(tc);
        }
    }

    private List<String> readIdList(String json) {
        if (json == null || json.isBlank()) return List.of();
        return objectMapper.readValue(json, new TypeReference<>() {
        });
    }

    private record CaseSeed(String label, boolean hidden, String inputJson, String expectedOutputJson, String explanation) {
    }

    public record SelectedExamItems(List<McqQuestion> mcqs, List<CodingProblem> codingProblems) {
    }
}
