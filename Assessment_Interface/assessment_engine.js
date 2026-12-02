/**
 * SkillBridge Dynamic Assessment Engine
 * -----------------------------------
 * Guarantees:
 * 1. Per-user, per-domain strictly non-repeating 20 MCQs & 5 Coding Problems across attempts.
 * 2. Strict Coding Difficulty Mix: 2 Easy, 2 Medium, 1 Hard every single attempt.
 * 3. Every coding problem has exact 3 Visible Example Test Cases + 3 Hidden Test Cases.
 * 4. Optional live multi-platform CS MCQ enrichment (CORS-safe OpenTDB) + deterministic fallback.
 * 5. Parameterized MCQ & Coding factories covering all 18 SkillBridge domains.
 */
(function (global) {
  'use strict';

  function createRng(seedStr) {
    let h = 2166136261 >>> 0;
    const str = String(seedStr || 'sb_default');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function next() {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(arr, rng) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function buildShuffledOptions(correctText, distractors, rng) {
    const uniq = [];
    const seen = new Set([String(correctText)]);
    for (let i = 0; i < distractors.length; i++) {
      const d = String(distractors[i]);
      if (!seen.has(d)) {
        seen.add(d);
        uniq.push(d);
      }
    }
    while (uniq.length < 3) {
      uniq.push(String(correctText) + ' (alt ' + (uniq.length + 1) + ')');
    }
    const packed = [{ text: String(correctText), isCorrect: true }]
      .concat(uniq.slice(0, 3).map(d => ({ text: d, isCorrect: false })));
    const mixed = shuffleWithRng(packed, rng);
    return {
      options: mixed.map(x => x.text),
      answer: mixed.findIndex(x => x.isCorrect)
    };
  }

  function decodeHtmlEntities(str) {
    if (!str) return '';
    return String(str)
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&rsquo;/g, "'")
      .replace(/&ldquo;/g, '"')
      .replace(/&rdquo;/g, '"');
  }

  // Domains eligible for general CS/Engineering OpenTDB augmentation
  const CS_OPENTDB_DOMAINS = new Set([
    'DSA (Data Structures & Algorithms)',
    'C Programming',
    'Python Development',
    'Java Development',
    'Web Development',
    'Cybersecurity',
    'Cloud Computing',
    'SQL',
    'Git'
  ]);

  async function fetchLiveCSQuestions(domain, seenSet, rng) {
    if (typeof fetch !== 'function' || !CS_OPENTDB_DOMAINS.has(domain)) return [];
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 1400) : null;
    try {
      const res = await fetch('https://opentdb.com/api.php?amount=8&category=18&type=multiple', {
        signal: controller ? controller.signal : undefined
      });
      if (!res || !res.ok) return [];
      const payload = await res.json();
      if (!payload || payload.response_code !== 0 || !Array.isArray(payload.results)) return [];

      const mapped = [];
      payload.results.forEach((item, idx) => {
        const qText = decodeHtmlEntities(item.question);
        const correct = decodeHtmlEntities(item.correct_answer);
        const wrongs = (item.incorrect_answers || []).map(decodeHtmlEntities);
        const sig = 'otdb_' + qText.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 28);
        if (seenSet.has(sig) || !qText || !correct || wrongs.length < 3) return;
        const choice = buildShuffledOptions(correct, wrongs, rng);
        const diff = item.difficulty === 'hard' ? 'Hard' : (item.difficulty === 'medium' ? 'Medium' : 'Easy');
        mapped.push({
          id: sig,
          difficulty: diff,
          platform: 'OpenTDB CS Verified',
          question: qText,
          options: choice.options,
          answer: choice.answer,
          explanation: 'Verified Computer Science reference answer: "' + correct + '".'
        });
      });
      return mapped;
    } catch (_) {
      return [];
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // =========================================================================
  // 1. PARAMETERIZED DOMAIN MCQ GENERATORS (Infinite Non-Repeating Variants)
  // =========================================================================
  const DOMAIN_MCQ_FACTORIES = {
    // Domain-grouped + domain-specific computational/conceptual templates
    computeArrayTrace: function (domain, diff, variantSeed, rng) {
      const a = randInt(rng, 2, 9);
      const b = randInt(rng, 10, 24);
      const step = randInt(rng, 2, 5);
      const mod = randInt(rng, 3, 7);
      const nums = [a, a + step, a + step * 2, b, b + step];
      const filtered = nums.filter(x => x % mod !== 0).map(x => x * 2);
      const ans = filtered.reduce((acc, v) => acc + v, 0);

      if (domain === 'Python Development') {
        const c = buildShuffledOptions(
          String(ans),
          [String(ans + step * 2), String(Math.max(1, ans - a * 2)), String(nums.reduce((s, v) => s + v, 0))],
          rng
        );
        return {
          id: `gen_py_comp_${a}_${b}_${step}_${mod}_${variantSeed}`,
          difficulty: diff,
          platform: 'Python Docs Tracing',
          question: `What integer value does this Python comprehension evaluate to?\nnums = [${nums.join(', ')}]\nres = sum(x * 2 for x in nums if x % ${mod} != 0)`,
          options: c.options,
          answer: c.answer,
          explanation: `Elements not divisible by ${mod} are doubled and summed: ${filtered.join(' + ')} = ${ans}.`
        };
      }
      if (domain === 'Java Development' || domain === 'Spring Boot') {
        const c = buildShuffledOptions(
          String(ans),
          [String(ans + 4), String(Math.max(0, ans - b)), String(nums.length * mod)],
          rng
        );
        return {
          id: `gen_java_stream_${a}_${b}_${step}_${mod}_${variantSeed}`,
          difficulty: diff,
          platform: 'Oracle Java Streams Lab',
          question: `What does this Java Stream pipeline output?\nList.of(${nums.join(', ')}).stream().filter(x -> x % ${mod} != 0).mapToInt(x -> x * 2).sum()`,
          options: c.options,
          answer: c.answer,
          explanation: `Values where x % ${mod} != 0 are multiplied by 2 and summed, returning ${ans}.`
        };
      }
      const c = buildShuffledOptions(
        String(ans),
        [String(ans + 2), String(Math.max(0, ans - step * 2)), String(ans + step * 3)],
        rng
      );
      return {
        id: `gen_js_reduce_${a}_${b}_${step}_${mod}_${variantSeed}`,
        difficulty: diff,
        platform: 'Frontend Runtime Trace',
        question: `What does the following array pipeline return?\n[${nums.join(', ')}].filter(x => x % ${mod} !== 0).map(x => x * 2).reduce((a, b) => a + b, 0)`,
        options: c.options,
        answer: c.answer,
        explanation: `Filtered elements doubled yield [${filtered.join(', ')}], summing to ${ans}.`
      };
    },

    computeBitwiseOrPointer: function (domain, diff, variantSeed, rng) {
      const x = randInt(rng, 5, 29);
      const y = randInt(rng, 3, 19);
      const shift = randInt(rng, 1, 3);
      const xorVal = (x ^ y) << shift;
      const c = buildShuffledOptions(
        String(xorVal),
        [String((x & y) << shift), String((x | y) << shift), String(x ^ (y << shift))],
        rng
      );
      const lang = domain === 'C Programming' ? 'C' : (domain === 'Java Development' ? 'Java' : 'Binary Logic');
      return {
        id: `gen_bit_${x}_${y}_${shift}_${variantSeed}`,
        difficulty: diff,
        platform: `${lang} Expressions`,
        question: `Evaluate the bitwise expression: (${x} ^ ${y}) << ${shift}`,
        options: c.options,
        answer: c.answer,
        explanation: `${x} XOR ${y} = ${x ^ y}. Left-shifting by ${shift} multiplies by ${1 << shift}, giving ${xorVal}.`
      };
    },

    computeComplexityOrTree: function (domain, diff, variantSeed, rng) {
      const nodes = [15, 31, 63, 127, 255, 511, 1023][randInt(rng, 0, 6)];
      const depth = Math.round(Math.log2(nodes + 1)) - 1;
      const c = buildShuffledOptions(
        `${depth} levels (${depth + 1} nodes on root-to-leaf path)`,
        [`${nodes} levels`, `${Math.floor(nodes / 2)} comparisons`, `O(1) height independent of ${nodes}`],
        rng
      );
      return {
        id: `gen_tree_${nodes}_${variantSeed}`,
        difficulty: diff,
        platform: 'Algorithms & Trees',
        question: `In a balanced full binary tree (or Merkle/BST structure) containing N = ${nodes} total nodes, what is the maximum edge depth from root to any leaf?`,
        options: c.options,
        answer: c.answer,
        explanation: `A full binary tree with ${nodes} = 2^(${depth + 1}) - 1 nodes has maximum root-to-leaf edge height ${depth}.`
      };
    },

    computeSqlAgg: function (domain, diff, variantSeed, rng) {
      const base = randInt(rng, 100, 300);
      const t1 = base + 50;
      const t2 = base + 120;
      const rows = [base, t1, t1, t2, null];
      const countStar = 5;
      const countCol = 4;
      const distinctCol = 3;
      const variant = variantSeed % 3;
      if (variant === 0) {
        const c = buildShuffledOptions(String(countCol), [String(countStar), String(distinctCol), '0'], rng);
        return {
          id: `gen_sql_cnt_${base}_${variantSeed}`,
          difficulty: diff,
          platform: 'PostgreSQL Query Lab',
          question: `Given column scores = [${rows.map(r => r === null ? 'NULL' : r).join(', ')}] in a 5-row table, what does SELECT COUNT(scores) FROM exam_results; return?`,
          options: c.options,
          answer: c.answer,
          explanation: `COUNT(column) ignores NULL rows, counting ${countCol} non-null entries, whereas COUNT(*) returns 5.`
        };
      }
      if (variant === 1) {
        const c = buildShuffledOptions(String(distinctCol), [String(countCol), String(countStar), '2'], rng);
        return {
          id: `gen_sql_dist_${base}_${variantSeed}`,
          difficulty: diff,
          platform: 'ANSI SQL Reference',
          question: `Given column scores = [${rows.map(r => r === null ? 'NULL' : r).join(', ')}], what does SELECT COUNT(DISTINCT scores) FROM exam_results; return?`,
          options: c.options,
          answer: c.answer,
          explanation: `Distinct non-null values are {${base}, ${t1}, ${t2}}, totaling ${distinctCol}.`
        };
      }
      const avg = Math.round((base + t1 + t1 + t2) / 4);
      const wrongAvg = Math.round((base + t1 + t1 + t2) / 5);
      const c = buildShuffledOptions(String(avg), [String(wrongAvg), String(base + t2), 'NULL'], rng);
      return {
        id: `gen_sql_avg_${base}_${variantSeed}`,
        difficulty: diff,
        platform: 'SQL Aggregate Engine',
        question: `For column val = [${rows.map(r => r === null ? 'NULL' : r).join(', ')}], how does SELECT ROUND(AVG(val)) evaluate (ignoring NULLs per ANSI SQL)?`,
        options: c.options,
        answer: c.answer,
        explanation: `SQL AVG excludes NULL, dividing sum (${base + t1 + t1 + t2}) by 4 non-null rows = ${avg}.`
      };
    },

    computeCloudScaleOrSubnet: function (domain, diff, variantSeed, rng) {
      if (variantSeed % 2 === 0) {
        const curRep = randInt(rng, 2, 6);
        const curCpu = randInt(rng, 70, 95);
        const targetCpu = randInt(rng, 35, 55);
        const maxRep = curRep + 6;
        const desired = Math.min(maxRep, Math.ceil(curRep * (curCpu / targetCpu)));
        const c = buildShuffledOptions(
          `${desired} pods`,
          [`${Math.max(1, desired - 2)} pods`, `${maxRep + 2} pods`, `${curRep} pods (unchanged)`],
          rng
        );
        return {
          id: `gen_k8s_hpa_${curRep}_${curCpu}_${targetCpu}_${variantSeed}`,
          difficulty: diff,
          platform: 'Kubernetes HPA Spec',
          question: `A Kubernetes Deployment runs ${curRep} pods at ${curCpu}% average CPU utilization with target ${targetCpu}% and maxReplicas=${maxRep}. Using ceil(current * (metric / target)), how many desired replicas are computed?`,
          options: c.options,
          answer: c.answer,
          explanation: `ceil(${curRep} * (${curCpu} / ${targetCpu})) clamped to ${maxRep} equals ${desired} pods.`
        };
      }
      const cidr = [24, 25, 26, 27, 28, 29][randInt(rng, 0, 5)];
      const hostBits = 32 - cidr;
      const total = Math.pow(2, hostBits);
      const usable = total - 2;
      const c = buildShuffledOptions(
        `${usable} usable host IPs (${total} total addresses)`,
        [`${total} usable host IPs`, `${usable - 2} usable host IPs`, `${cidr * 2} usable host IPs`],
        rng
      );
      return {
        id: `gen_cidr_${cidr}_${variantSeed}`,
        difficulty: diff,
        platform: 'AWS VPC & Networking',
        question: `In standard IPv4 subnetting (excluding network & broadcast addresses), how many usable host IPv4 addresses are in a /${cidr} CIDR block?`,
        options: c.options,
        answer: c.answer,
        explanation: `With ${hostBits} host bits, 2^${hostBits} - 2 = ${total} - 2 = ${usable} usable host addresses.`
      };
    },

    computeAiMlMetric: function (domain, diff, variantSeed, rng) {
      const tp = randInt(rng, 30, 80);
      const fp = randInt(rng, 10, 30);
      const fn = randInt(rng, 10, 30);
      const tn = randInt(rng, 40, 100);
      if (variantSeed % 2 === 0) {
        const prec = Math.round((tp / (tp + fp)) * 100);
        const rec = Math.round((tp / (tp + fn)) * 100);
        const c = buildShuffledOptions(
          `Precision ~${prec}%, Recall ~${rec}%`,
          [`Precision ~${rec}%, Recall ~${prec}%`, `Precision ~${Math.round((tp / (tp + tn)) * 100)}%, Recall ~${prec}%`, `Accuracy 100%`],
          rng
        );
        return {
          id: `gen_ml_pr_${tp}_${fp}_${fn}_${variantSeed}`,
          difficulty: diff,
          platform: 'Scikit-Learn Evaluation',
          question: `A binary classifier produces TP=${tp}, FP=${fp}, FN=${fn}, TN=${tn}. Approximately what are its Precision and Recall percentages?`,
          options: c.options,
          answer: c.answer,
          explanation: `Precision = TP/(TP+FP) = ${tp}/${tp + fp} (~${prec}%); Recall = TP/(TP+FN) = ${tp}/${tp + fn} (~${rec}%).`
        };
      }
      const x1 = randInt(rng, 2, 6);
      const w1 = randInt(rng, 1, 4);
      const bias = randInt(rng, -5, 4);
      const z = x1 * w1 + bias;
      const relu = Math.max(0, z);
      const c = buildShuffledOptions(
        String(relu),
        [String(z < 0 ? z : -relu), String(relu + w1), String(Math.abs(z) + 3)],
        rng
      );
      return {
        id: `gen_ml_relu_${x1}_${w1}_${bias}_${variantSeed}`,
        difficulty: diff,
        platform: 'PyTorch Forward Pass',
        question: `For a single neuron with input x=${x1}, weight w=${w1}, bias b=${bias}, and ReLU activation max(0, w*x + b), what is the output?`,
        options: c.options,
        answer: c.answer,
        explanation: `Pre-activation z = (${w1}*${x1}) + (${bias}) = ${z}. ReLU(${z}) = ${relu}.`
      };
    },

    computeDataAnalyticsStat: function (domain, diff, variantSeed, rng) {
      const a = randInt(rng, 10, 25);
      const arr = [a, a + 4, a + 8, a + 12, a + 100];
      const median = arr[2];
      const mean = Math.round(arr.reduce((s, v) => s + v, 0) / 5);
      const c = buildShuffledOptions(
        `Median = ${median}, Mean = ${mean} (Median resists the outlier)`,
        [`Median = ${mean}, Mean = ${median}`, `Median = ${a + 12}, Mean = ${a}`, `Both equal ${median}`],
        rng
      );
      return {
        id: `gen_da_stat_${a}_${variantSeed}`,
        difficulty: diff,
        platform: 'Statistics & Pandas',
        question: `For latency observations [${arr.join(', ')}] ms containing an extreme tail spike, what are the Median and Mean, and which resists the outlier?`,
        options: c.options,
        answer: c.answer,
        explanation: `Sorted middle value is ${median}; arithmetic mean is pulled to ${mean} by the ${a + 100} outlier.`
      };
    },

    computeBlockchainGasOrNonce: function (domain, diff, variantSeed, rng) {
      const baseFee = randInt(rng, 15, 45);
      const tip = randInt(rng, 1, 8);
      const gas = 21000;
      const burned = baseFee * gas;
      const validatorTip = tip * gas;
      const c = buildShuffledOptions(
        `${burned.toLocaleString()} Gwei burned, ${validatorTip.toLocaleString()} Gwei to validator`,
        [`${validatorTip.toLocaleString()} Gwei burned, ${burned.toLocaleString()} Gwei to validator`, `${((baseFee + tip) * gas).toLocaleString()} Gwei burned`, `0 Gwei burned under EIP-1559`],
        rng
      );
      return {
        id: `gen_bc_eip1559_${baseFee}_${tip}_${variantSeed}`,
        difficulty: diff,
        platform: 'Ethereum EIP-1559 Spec',
        question: `An EIP-1559 ETH transfer consumes 21,000 gas with baseFee=${baseFee} Gwei and priorityFee=${tip} Gwei. How is the fee split?`,
        options: c.options,
        answer: c.answer,
        explanation: `Base fee (${baseFee}*21000=${burned.toLocaleString()} Gwei) is burned; priority tip (${tip}*21000=${validatorTip.toLocaleString()} Gwei) goes to the validator.`
      };
    },

    computeSecurityEntropyOrMask: function (domain, diff, variantSeed, rng) {
      const len = randInt(rng, 6, 12);
      const c = buildShuffledOptions(
        `26^${len} (or 62^${len} mixed alphanumeric) combinations before salting/Argon2 cost`,
        [`${len * 26} combinations`, `${len}! combinations`, `Linear O(n) in password length`],
        rng
      );
      return {
        id: `gen_sec_entropy_${len}_${variantSeed}`,
        difficulty: diff,
        platform: 'OWASP Auth Guidelines',
        question: `Assuming purely lowercase letters (26 chars), what is the brute-force keyspace size of a ${len}-character password, explaining why Argon2/bcrypt work factors matter?`,
        options: c.options,
        answer: c.answer,
        explanation: `Keyspace grows exponentially (alphabet^length = 26^${len}); adaptive KDFs raise cost per guess.`
      };
    },

    computeUiUxContrastOrFitts: function (domain, diff, variantSeed, rng) {
      const sizePt = [11, 12, 14, 16, 18, 20][randInt(rng, 0, 5)];
      const isLarge = sizePt >= 18;
      const minRatio = isLarge ? '3.0:1' : '4.5:1';
      const c = buildShuffledOptions(
        `${minRatio} minimum contrast ratio (${isLarge ? 'Large' : 'Normal'} text under WCAG 2.1 AA)`,
        [isLarge ? '4.5:1' : '3.0:1', '1.5:1 minimum', '12.0:1 mandatory for all UI'],
        rng
      );
      return {
        id: `gen_ui_wcag_${sizePt}_${variantSeed}`,
        difficulty: diff,
        platform: 'W3C WCAG 2.1 AA',
        question: `Under WCAG 2.1 Level AA accessibility guidelines, what minimum luminance contrast ratio is required for non-bold text at ${sizePt}pt?`,
        options: c.options,
        answer: c.answer,
        explanation: `Normal text (<18pt) requires 4.5:1 under WCAG AA; large text (>=18pt regular or >=14pt bold) requires 3.0:1.`
      };
    },

    computeIoTOrRoboticsCalc: function (domain, diff, variantSeed, rng) {
      if (domain === 'Robotics & Automation') {
        const sp = randInt(rng, 80, 120);
        const pv = randInt(rng, 55, 75);
        const kp = randInt(rng, 2, 4);
        const err = sp - pv;
        const pTerm = kp * err;
        const c = buildShuffledOptions(
          `Error = ${err}, Proportional term = ${pTerm}`,
          [`Error = -${err}, Proportional term = -${pTerm}`, `Error = ${sp + pv}, Proportional term = ${kp * (sp + pv)}`, `Error = ${err}, Proportional term = ${Math.round(err / kp)}`],
          rng
        );
        return {
          id: `gen_rob_pid_${sp}_${pv}_${kp}_${variantSeed}`,
          difficulty: diff,
          platform: 'ROS2 Control Loop',
          question: `A robot joint PID controller has setpoint=${sp} deg, measured feedback=${pv} deg, and Kp=${kp}. What is the instantaneous error e(t) and P-term output?`,
          options: c.options,
          answer: c.answer,
          explanation: `e(t) = setpoint - feedback = ${sp} - ${pv} = ${err}; Proportional output = Kp * e(t) = ${kp} * ${err} = ${pTerm}.`
        };
      }
      const activeMs = randInt(rng, 40, 150);
      const sleepMs = randInt(rng, 850, 1900);
      const total = activeMs + sleepMs;
      const dutyPct = Math.round((activeMs / total) * 1000) / 10;
      const c = buildShuffledOptions(
        `${dutyPct}% duty cycle`,
        [`${(100 - dutyPct).toFixed(1)}% duty cycle`, `${Math.round((sleepMs / activeMs) * 10)}% duty cycle`, `50.0% fixed`],
        rng
      );
      return {
        id: `gen_iot_duty_${activeMs}_${sleepMs}_${variantSeed}`,
        difficulty: diff,
        platform: 'Embedded ESP32 Power',
        question: `An IoT sensor wakes for ${activeMs} ms to transmit via MQTT and deep-sleeps for ${sleepMs} ms each cycle. What is its duty cycle percentage?`,
        options: c.options,
        answer: c.answer,
        explanation: `Duty cycle = active / (active + sleep) = ${activeMs} / ${total} = ${dutyPct}%.`
      };
    },

    computeTestingOrGitScenario: function (domain, diff, variantSeed, rng) {
      if (domain === 'Git') {
        const commits = randInt(rng, 2, 6);
        const c = buildShuffledOptions(
          `Moves HEAD & current branch ${commits} commits back while keeping modifications unstaged in working directory`,
          [`Permanently deletes the last ${commits} commits and discards all uncommitted changes`, `Moves changes to staging index automatically`, `Pushes ${commits} commits to origin/main`],
          rng
        );
        return {
          id: `gen_git_reset_${commits}_${variantSeed}`,
          difficulty: diff,
          platform: 'Pro Git Internals',
          question: `What does executing \`git reset --mixed HEAD~${commits}\` (or default \`git reset HEAD~${commits}\`) do in a repository?`,
          options: c.options,
          answer: c.answer,
          explanation: `--mixed (the default mode) rewinds branch HEAD by ${commits} commits and resets staging, leaving changes in working tree.`
        };
      }
      const minV = randInt(rng, 10, 20);
      const maxV = minV + randInt(rng, 40, 80);
      const c = buildShuffledOptions(
        `${minV - 1}, ${minV}, ${minV + 1}, ${maxV - 1}, ${maxV}, ${maxV + 1}`,
        [`Only ${minV} and ${maxV}`, `Random values in [${minV}, ${maxV}] only`, `Only negative integers`],
        rng
      );
      return {
        id: `gen_qa_bva_${minV}_${maxV}_${variantSeed}`,
        difficulty: diff,
        platform: 'ISTQB BVA Spec',
        question: `For an input field accepting valid integers in the closed range [${minV}, ${maxV}], which test set exemplifies strict Boundary Value Analysis (BVA)?`,
        options: c.options,
        answer: c.answer,
        explanation: `BVA targets just-below, on, and just-above both lower (${minV}) and upper (${maxV}) boundaries.`
      };
    },

    // Additional broad concept/architecture bank shared & adapted per domain
    computeArchitecturePattern: function (domain, diff, variantSeed, rng) {
      const scenariosByDomain = {
        'Java Development': [
          ['ConcurrentHashMap vs HashMap', 'Thread-safe bucket-level CAS/locking without blocking full-map reads', ['Sorts keys lexicographically', 'Allows unlimited null keys and values', 'Stores objects on disk automatically']],
          ['Java Record Classes (Java 16+)', 'Immutable shallow data-carrier classes auto-generating constructor, getters, equals, hashCode, and toString', ['Mutable JPA entities requiring Hibernate proxies', 'Global static utility namespaces', 'Replacement for abstract interfaces']],
          ['Try-with-resources statement', 'Guarantees deterministic closing of AutoCloseable resources even if an exception is thrown', ['Retries failed network calls automatically', 'Disables garbage collection', 'Compiles bytecode ahead of time']],
          ['JVM Generational Garbage Collection', 'Partitions heap into Young (Eden/Survivor) and Old/Tenured spaces exploiting the weak generational hypothesis', ['Frees stack variables using manual free()', 'Compresses Strings into ZIP files', 'Executes SQL triggers inside the JVM']]
        ],
        'Python Development': [
          ['Python Generators (`yield`)', 'Produce values lazily on iteration with O(1) memory footprint instead of materializing full lists', ['Compile Python directly to C machine code', 'Execute across GPU CUDA cores automatically', 'Bypass syntax checking at import time']],
          ['`functools.lru_cache` Decorator', 'Memoizes pure function return values keyed by arguments up to maxsize in O(1) lookup time', ['Encrypts return payloads with AES', 'Persists state to PostgreSQL', 'Runs functions in background threads']],
          ['Python `with` Context Manager Protocol', 'Ensures `__enter__` and `__exit__` clean up locks/files reliably on normal exit or exception', ['Imports packages asynchronously', 'Enforces static typing at runtime', 'Creates deep copies of all arguments']],
          ['`asyncio.gather()` Concurrency', 'Runs multiple coroutines concurrently on a single event loop, overlapping non-blocking I/O waits', ['Spawns separate OS processes per CPU core', 'Overrides the OS kernel scheduler', 'Replaces pytest unit assertions']]
        ],
        'DSA (Data Structures & Algorithms)': [
          ['Monotonic Stack Pattern', 'Maintains strictly increasing/decreasing elements to solve Next Greater Element in O(N) amortized time', ['Sorts linked lists in O(log N) total time', 'Traverses graphs level-by-level in O(1) space', 'Replaces balanced AVL trees for range queries']],
          ['Disjoint Set Union (Union-Find) with Path Compression', 'Tracks connected components with near-constant O(alpha(N)) amortized find/union operations', ['Computes all-pairs shortest paths on negative cycles', 'Performs regex matching in O(N)', 'Encrypts adjacency matrices']],
          ['Kahn\'s Topological Sort Algorithm', 'Processes zero-in-degree DAG vertices iteratively via a queue, detecting cycles if visited count < V', ['Finds minimum spanning trees in dense graphs', 'Balances Red-Black tree rotations', 'Multiplies sparse matrices']],
          ['Sliding Window Two-Pointer Technique', 'Maintains dynamic [L, R] invariants over contiguous subarrays, avoiding O(N^2) nested loops', ['Finds shortest paths in arbitrary weighted digraphs', 'Solves NP-complete TSP in polynomial time', 'Balances B+ tree pages on disk']]
        ],
        'C Programming': [
          ['`malloc` vs `calloc` Allocation', '`calloc` zeroes allocated bytes and takes `(count, size)`; `malloc` leaves heap bytes uninitialized', ['`malloc` frees memory automatically on scope exit', '`calloc` allocates on the call stack instead of heap', 'Both throw C++ exceptions on OOM']],
          ['`volatile` Type Qualifier', 'Prevents compiler optimizations from caching a variable in registers when hardware/ISRs modify it externally', ['Makes memory read-only across threads', 'Allocates variables into CPU L1 cache', 'Automatically adds mutex locks around reads']],
          ['Dangling Pointer Undefined Behavior', 'A pointer continuing to reference heap/stack memory after `free()` or function frame return', ['A NULL pointer checked before dereference', 'A const pointer pointing to const data', 'A pointer incremented by sizeof(char)']],
          ['Function Pointer Callback Signature', 'Enables runtime dispatch (like `qsort` comparator) by passing the code address of a matching function', ['Automatically inlines recursive functions', 'Converts structs into JSON strings', 'Allocates variable-length stack arrays']]
        ],
        'Web Development': [
          ['Same-Origin Policy & CORS Preflight (`OPTIONS`)', 'Browser sends preflight OPTIONS check before non-simple cross-origin requests (e.g., JSON PUT/DELETE with custom headers)', ['Server compresses HTML using Brotli', 'Browser strips all CSS stylesheets on localhost', 'Converts HTTP/1.1 sockets directly into WebRTC']],
          ['Service Worker Lifecycle & Cache API', 'Intercepts network fetch events off the main thread to enable offline resilience and background sync', ['Replaces SQL databases inside browser cookies', 'Compiles TypeScript inside CSS stylesheets', 'Bypasses TLS certificate verification']],
          ['Event Delegation Pattern', 'Attaches a single listener on a parent container using `event.target.closest()`, reducing memory for dynamic children', ['Blocks event bubbling via CSS properties', 'Disables keyboard navigation on forms', 'Reloads the DOM on every mousemove']],
          ['Content Security Policy (`CSP`) Header', 'Mitigates XSS by restricting trusted script origins and blocking unsafe inline script execution', ['Caches images permanently in localStorage', 'Increases TCP congestion window size', 'Replaces OAuth2 bearer tokens']]
        ],
        'React': [
          ['React `useEffect` Cleanup Function', 'Runs before the next effect re-execution and upon unmount to clear timers, subscriptions, or AbortControllers', ['Saves component props to IndexedDB', 'Re-renders child components synchronously twice in prod', 'Serializes JSX into XML files']],
          ['Reconciliation `key` Prop Role', 'Uniquely identifies sibling elements across renders so React preserves DOM state instead of remounting incorrectly', ['Sets the CSS z-index stacking order', 'Encrypts state stored inside Redux', 'Defines TypeScript generic constraints']],
          ['`React.memo` vs `useMemo`', '`React.memo` memoizes a functional component against shallow prop equality; `useMemo` caches an expensive derived value', ['Both prevent initial mount completely', '`useMemo` triggers network fetches automatically', '`React.memo` turns hooks into class components']],
          ['Controlled vs Uncontrolled Form Inputs', 'Controlled inputs derive `value` from React state (`onChange`); uncontrolled inputs read DOM `ref` directly', ['Uncontrolled inputs cannot submit forms', 'Controlled inputs bypass browser events', 'React only allows controlled inputs in strict mode']]
        ],
        'Spring Boot': [
          ['`@Transactional` Proxy Behavior', 'Spring AOP wraps public calls via proxies; internal self-invocation (`this.method()`) bypasses the transaction proxy', ['Disables JPA lazy loading globally', 'Converts SQL queries into MongoDB aggregations', 'Forces HTTP requests onto UDP sockets']],
          ['Spring IoC Bean Scopes (`singleton` vs `prototype`)', 'Singleton creates one shared bean per ApplicationContext; prototype instantiates a fresh bean on every injection/lookup', ['Prototype beans are destroyed by Spring automatically on shutdown', 'Singleton prevents multithreaded requests in controllers', 'Both scopes store state in browser cookies']],
          ['`@RestController` vs `@Controller`', '`@RestController` combines `@Controller` and `@ResponseBody`, serializing return objects directly to JSON/XML', ['`@RestController` forbids GET requests', '`@Controller` cannot access service beans', '`@RestController` disables dependency injection']],
          ['Spring Boot Auto-Configuration (`@EnableAutoConfiguration`)', 'Conditionally registers infrastructure beans based on classpath JARs and `@ConditionalOn*` predicates', ['Generates database schemas without JDBC drivers', 'Uploads compiled JARs directly to Maven Central', 'Replaces JVM bytecode verification']]
        ],
        'SQL': [
          ['B-Tree Composite Index Leftmost Prefix Rule', 'An index on `(A, B, C)` efficiently accelerates queries filtering on `(A)`, `(A, B)`, or `(A, B, C)`, not `(B, C)` alone', ['Indexes speed up bulk INSERT operations 10x', 'Every column needs a separate index regardless of cardinality', 'B-Tree indexes cannot support range `<` predicates']],
          ['`HAVING` vs `WHERE` Clause Execution Order', '`WHERE` filters raw rows before grouping; `HAVING` filters aggregated groups produced by `GROUP BY`', ['`HAVING` executes before `FROM` joins', '`WHERE` supports aggregate functions like `SUM(x) > 10` directly', 'They behave identically in every query']],
          ['Window Functions (`RANK` vs `DENSE_RANK`)', '`RANK()` leaves gaps after ties (1, 1, 3); `DENSE_RANK()` assigns consecutive ranks (1, 1, 2) without gaps', ['Both collapse rows into one summary row like GROUP BY', '`DENSE_RANK()` ignores ORDER BY clauses', 'Both require a subquery in MySQL 8+ / PostgreSQL']],
          ['ACID Transaction Isolation (`Phantom Read`)', 'Prevented by `SERIALIZABLE` (or predicate locks/MVCC snapshots) so repeated range queries inside a transaction yield consistent row sets', ['Occurs only when tables lack primary keys', 'Fixed automatically by using LEFT JOIN', 'Caused by forgetting semicolon terminators']]
        ],
        'Cloud Computing': [
          ['Horizontal vs Vertical Scaling', 'Horizontal scales out by adding stateless nodes behind a load balancer; vertical scales up CPU/RAM on a single instance', ['Vertical scaling provides infinite zero-downtime capacity', 'Horizontal scaling forbids container orchestration', 'Both require rewriting SQL databases into CSV']],
          ['S3 Presigned URLs', 'Grant temporary, time-bounded direct upload/download access to private objects without exposing IAM secret keys to clients', ['Make private buckets permanently public', 'Compress EC2 snapshots automatically', 'Bypass HTTPS encryption for faster transfer']],
          ['Multi-AZ RDS Deployment vs Read Replicas', 'Multi-AZ provides synchronous standby failover for high availability; Read Replicas scale asynchronous read traffic', ['Read Replicas offer synchronous zero-RPO automatic failover by default', 'Multi-AZ allows active writes on both standby and primary simultaneously', 'Both require manual DNS edits during outages']],
          ['Docker Multi-Stage Builds', 'Compiles binaries in a heavy SDK builder stage and copies only runtime artifacts into a minimal distroless/alpine final image', ['Doubles container image size for redundancy', 'Runs multiple kernels inside one container', 'Disables layer caching during `docker build`']]
        ],
        'Git': [
          ['`git rebase` vs `git merge` History', 'Rebase replays commits linearly onto a new base commit producing clean linear history; merge creates a two-parent merge commit preserving branch topology', ['Merge rewrites remote SHA-1 commit hashes', 'Rebase is recommended on shared public `main` branches', 'Both delete untagged branches automatically']],
          ['`git cherry-pick <sha>` Purpose', 'Applies the diff of a specific single commit from another branch as a new commit onto the current HEAD', ['Deletes intermediate commits from origin', 'Resets working directory to initial commit', 'Merges an entire remote repository']],
          ['`git reflog` Recovery Safety Net', 'Tracks local updates to branch tips and HEAD even after hard resets or amended rebases until garbage-collected', ['Synchronizes private uncommitted drafts to GitHub', 'Encrypts commit messages with GPG', 'Detects merge conflicts before fetching']],
          ['Fast-Forward Merge Condition', 'Occurs when the target branch has no new divergent commits since the feature branch diverged, simply advancing the branch pointer', ['Happens only during `git merge --no-ff`', 'Requires manual resolution of all files', 'Only works when branches have identical filenames']]
        ],
        'Software Testing / QA Engineering': [
          ['Testing Pyramid Distribution', 'Emphasizes a broad base of fast isolated unit tests, moderate integration tests, and selective end-to-end UI tests', ['Recommends 90% manual UI click-testing and 10% unit tests', 'Excludes API contract tests from CI pipelines', 'Runs production monitoring instead of assertions']],
          ['Mock vs Stub Test Doubles', 'Stubs supply canned indirect inputs; Mocks also assert interaction expectations (call count, arguments) during verification', ['Mocks hit live external production databases', 'Stubs fail tests when a method is called twice', 'They cannot be used with dependency injection']],
          ['Regression vs Smoke Testing', 'Smoke testing quickly validates core build sanity after deployment; regression testing verifies existing features remain intact after changes', ['Smoke tests exhaustively test every edge case', 'Regression tests only run before initial release v1.0', 'Smoke testing replaces security scanning']],
          ['Flaky Test Root Causes in E2E Suites', 'Arbitrary `sleep()` waits, shared mutable test state, and unisolated clock/network race conditions', ['Deterministic pure unit assertions', 'Using unique per-test fixture seeds', 'Running tests with headless browsers']]
        ],
        'AI/ML Engineering': [
          ['Bias-Variance Tradeoff', 'High bias indicates underfitting overly simple models; high variance indicates overfitting noise in training data', ['Increasing model parameters always lowers variance', 'Cross-validation eliminates training bias cleanly', 'L2 regularization increases model variance']],
          ['Batch Normalization / LayerNorm Purpose', 'Stabilizes layer activation distributions during training, enabling higher learning rates and smoother gradient flow', ['Deletes attention heads in Transformers', 'Replaces backpropagation completely', 'Converts classification into unsupervised k-means']],
          ['RAG (Retrieval-Augmented Generation) Architecture', 'Retrieves relevant external vector-indexed context chunks at inference time to ground LLM outputs and curb hallucination', ['Retrains all model weights on every user query', 'Discards embeddings during tokenization', 'Requires zero prompt tokens']],
          ['Vanishing Gradients Mitigation', 'Uses ReLU/GELU activations, residual skip connections, and careful initialization (He/Xavier) to preserve deep gradient magnitudes', ['Using deep chains of Sigmoid layers with small weights', 'Removing normalization layers', 'Setting learning rate to 0']]
        ],
        'Data Analytics': [
          ['Left Join Multiplication (Fan-Out) Pitfall', 'Joining a fact table to a non-unique 1:N dimension inflates aggregated totals unless pre-aggregated or deduplicated', ['LEFT JOIN drops all unmatched left rows automatically', 'INNER JOIN preserves NULL keys from both tables', 'SQL GROUP BY resolves join multiplication before FROM']],
          ['COHORT Retention Analysis', 'Groups users by acquisition period (e.g. signup week) to measure repeat engagement decay over subsequent periods without survivorship bias', ['Averages all historical users into a single snapshot percentage', 'Measures only bounce rate on landing pages', 'Ignores churned inactive signups']],
          ['Interquartile Range (IQR) Outlier Rule', 'Flags observations falling below `Q1 - 1.5 * IQR` or above `Q3 + 1.5 * IQR` robustly without Gaussian assumptions', ['Uses sample mean +/- 0.5 * variance', 'Deletes the top 50% of observations', 'Requires data to be sorted strictly descending']],
          ['Star Schema (Fact vs Dimension Tables)', 'Stores quantitative event metrics & foreign keys in central Fact tables joined to descriptive context attributes in Dimension tables', ['Normalizes every table into 6NF chains of 20 joins', 'Stores all metrics inside JSON blobs in one row', 'Prohibits foreign keys cleanly']]
        ],
        'IoT & Edge Computing': [
          ['MQTT Quality of Service (QoS 0, 1, 2)', 'QoS 0 fires-and-forgets at-most-once; QoS 1 guarantees at-least-once delivery; QoS 2 ensures exactly-once via 4-step handshake', ['QoS 2 has lowest bandwidth overhead', 'QoS 0 guarantees zero packet loss over cellular links', 'MQTT does not use a broker']],
          ['Watchdog Timer (WDT) in Firmware', 'Hardware countdown timer that triggers a clean MCU reset if hung firmware stops periodically resetting ("petting") it', ['Synchronizes NTP timestamps across continents', 'Increases Wi-Fi antenna transmit gain', 'Measures ADC voltage resolution']],
          ['Edge Inference vs Cloud Offloading', 'Processing telemetry locally at the edge cuts round-trip latency, preserves bandwidth, and keeps operation resilient during WAN drops', ['Edge devices always have unlimited GPU VRAM', 'Cloud offloading works with zero internet connectivity', 'Edge models forbid quantization']],
          ['I2C Pull-Up Resistors', 'Open-drain SDA/SCL lines rely on pull-up resistors to drive logic HIGH when no slave or master pulls the bus LOW', ['I2C is a single-wire wireless protocol', 'SPI requires pull-up resistors on MOSI instead of chip select', 'I2C supports gigabit Ethernet speeds']]
        ],
        'Robotics & Automation': [
          ['Sensor Fusion with Extended Kalman Filter (EKF)', 'Combines noisy nonlinear sensor measurements (IMU + wheel odometry/LiDAR) with motion models to estimate optimal pose covariance', ['Replaces physical actuators with virtual springs', 'Solves sorting arrays in O(N log N)', 'Operates without uncertainty matrices']],
          ['Inverse Kinematics (IK) vs Forward Kinematics', 'Forward computes end-effector pose from joint angles; Inverse solves required joint angles to reach a desired 3D target pose', ['Inverse kinematics always has a unique closed-form solution for 7-DoF arms', 'Forward kinematics requires gradient descent iteratively', 'Both compute battery voltage levels']],
          ['ROS2 QoS Reliability & Durability Policies', 'Configure volatile/transient-local delivery and best-effort/reliable transport per topic depending on sensor stream vs map data', ['ROS2 enforces a single master broker node (`roscore`)', 'Prevents real-time DDS peer discovery', 'Converts C++ nodes into HTML canvas']],
          ['Simultaneous Localization and Mapping (SLAM)', 'Builds a consistent spatial map of an unknown environment while simultaneously estimating the robot trajectory within it (handling loop closure)', ['Requires pre-installed overhead GPS indoors', 'Applies only to stationary conveyor belts', 'Assumes obstacles never appear on maps']]
        ],
        'Blockchain / Web3': [
          ['Checks-Effects-Interactions (CEI) Pattern', 'Updates contract storage balances before making external `call`/ETH transfers, neutralizing recursive reentrancy exploits', ['Stores user private keys inside public events', 'Replaces Solidity `require()` statements', 'Forces zero gas cost for loops']],
          ['ERC-20 `approve` + `transferFrom` Flow', 'Two-step allowance pattern enabling decentralized protocols (DEX routers/escrows) to pull authorized token amounts cleanly', ['Sends tokens without owner cryptographic authorization', 'Converts NFTs directly into Bitcoin UTXOs', 'Compiles Vyper bytecode into Rust']],
          ['ZK-Rollup Validity Proofs vs Optimistic Fraud Proofs', 'ZK-Rollups prove batch validity upfront via cryptographic SNARK/STARK math for fast finality; Optimistic Rollups assume validity unless challenged within a dispute window', ['Optimistic rollups execute every transaction directly on L1 nodes', 'ZK-Rollups require a 7-day challenge window on withdrawals', 'Both eliminate transaction signatures']],
          ['Keccak-256 Storage Slot Calculation in EVM', 'Dynamic mappings compute slot `keccak256(abi.encode(key, baseSlot))` so unbounded keys never collide in 2^256 storage space', ['Allocates fixed contiguous RAM arrays on disk', 'Stores all mapping keys in sorted B-trees', 'Caps smart contracts to 10 total balances']]
        ],
        'Cybersecurity': [
          ['Parameterized Queries (Prepared Statements)', 'Separates SQL structure from bound parameter literals at the driver/parser level, eliminating SQL injection regardless of input characters', ['Escapes HTML angle brackets in React', 'Encrypts database tables with MD5', 'Prevents DDoS SYN floods']],
          ['SameSite Cookie Attribute + CSRF Tokens', 'Mitigates Cross-Site Request Forgery by preventing automatic cross-origin credential submission and requiring secret per-session anti-CSRF tokens', ['Prevents local SQLite file corruption', 'Eliminates need for HTTPS TLS handshakes', 'Enables inline eval() safely']],
          ['Principle of Zero Trust Micro-Segmentation', 'Eliminates implicit LAN trust; authorizes every workload-to-workload request continuously using mutual identity (mTLS) and least privilege', ['Places one outer firewall around an open internal subnet', 'Disables multi-factor authentication on VPN', 'Shares root SSH keys across developers']],
          ['JWT (`alg: none` & Signature Verification) Hardening', 'Servers must strictly whitelist expected asymmetric/HMAC verification algorithms (`RS256`/`HS256`) and verify `exp`/`aud` before trusting claims', ['JWT payloads are encrypted by default in base64url', 'Storing JWT secrets inside frontend JS enables verification', 'Replacing signatures with MD5 improves security']]
        ],
        'UI/UX Design': [
          ['8pt Spatial Grid Rhythm', 'Aligning margins, paddings, and component dimensions to multiples of 8px (with 4px half-steps) creates crisp visual rhythm and predictable responsive scaling', ['Requires all font sizes to be exactly 8px', 'Prohibits CSS Flexbox and CSS Grid', 'Removes all whitespace between cards']],
          ['Gestalt Principles (Proximity & Similarity)', 'Items positioned close together or sharing visual traits (shape/tone) are perceived as functionally grouped without heavy container borders', ['Forces every element into thick bright borders', 'Mandates rainbow color coding on forms', 'Applies only to print magazines']],
          ['Empty, Loading & Error States Design', 'Thoughtful skeletons/progress feedback, constructive error recovery copy, and helpful empty-state CTAs build trust and prevent dead-ends', ['Showing blank white screens while APIs load', 'Displaying raw stack traces directly to users', 'Removing submit buttons cleanly on load']],
          ['Accessible Focus Management & `prefers-reduced-motion`', 'Preserving visible keyboard `:focus-visible` outlines, trapping modal focus cleanly, and honoring OS reduced-motion preferences ensures inclusive UX', ['Setting `outline: none` globally with no replacement', 'Playing auto-looping parallax animations regardless of OS settings', 'Using color alone without icons/labels for errors']]
        ]
      };

      const entries = scenariosByDomain[domain] || scenariosByDomain['DSA (Data Structures & Algorithms)'];
      const picked = entries[variantSeed % entries.length];
      const [topic, correct, wrongs] = picked;
      const c = buildShuffledOptions(correct, wrongs, rng);
      return {
        id: `gen_arch_${domain.replace(/[^a-z0-9]/gi, '').slice(0, 6).toLowerCase()}_${variantSeed % entries.length}_${variantSeed}`,
        difficulty: diff,
        platform: 'Verified Engineering Spec',
        question: `[${domain}] Which engineering statement accurately describes ${topic}?`,
        options: c.options,
        answer: c.answer,
        explanation: `${topic}: ${correct}.`
      };
    }
  };

  function synthesizeDynamicMcq(domain, diff, variantSeed, rng) {
    // Mix computational/traceable templates with domain architectural concepts cleanly
    const selector = variantSeed % 4;
    if (selector === 0) {
      return DOMAIN_MCQ_FACTORIES.computeArchitecturePattern(domain, diff, variantSeed, rng);
    }
    if (selector === 1) {
      if (domain === 'SQL' || domain === 'Data Analytics') {
        return domain === 'SQL'
          ? DOMAIN_MCQ_FACTORIES.computeSqlAgg(domain, diff, variantSeed, rng)
          : DOMAIN_MCQ_FACTORIES.computeDataAnalyticsStat(domain, diff, variantSeed, rng);
      }
      if (domain === 'Cloud Computing') return DOMAIN_MCQ_FACTORIES.computeCloudScaleOrSubnet(domain, diff, variantSeed, rng);
      if (domain === 'AI/ML Engineering') return DOMAIN_MCQ_FACTORIES.computeAiMlMetric(domain, diff, variantSeed, rng);
      if (domain === 'Blockchain / Web3') return DOMAIN_MCQ_FACTORIES.computeBlockchainGasOrNonce(domain, diff, variantSeed, rng);
      if (domain === 'Cybersecurity') return DOMAIN_MCQ_FACTORIES.computeSecurityEntropyOrMask(domain, diff, variantSeed, rng);
      if (domain === 'UI/UX Design') return DOMAIN_MCQ_FACTORIES.computeUiUxContrastOrFitts(domain, diff, variantSeed, rng);
      if (domain === 'IoT & Edge Computing' || domain === 'Robotics & Automation') {
        return DOMAIN_MCQ_FACTORIES.computeIoTOrRoboticsCalc(domain, diff, variantSeed, rng);
      }
      if (domain === 'Git' || domain === 'Software Testing / QA Engineering') {
        return DOMAIN_MCQ_FACTORIES.computeTestingOrGitScenario(domain, diff, variantSeed, rng);
      }
      return DOMAIN_MCQ_FACTORIES.computeArrayTrace(domain, diff, variantSeed, rng);
    }
    if (selector === 2) {
      if (domain === 'C Programming' || domain === 'DSA (Data Structures & Algorithms)' || domain === 'Cybersecurity') {
        return DOMAIN_MCQ_FACTORIES.computeBitwiseOrPointer(domain, diff, variantSeed, rng);
      }
      if (domain === 'SQL') return DOMAIN_MCQ_FACTORIES.computeSqlAgg(domain, diff, variantSeed, rng);
      if (domain === 'UI/UX Design') return DOMAIN_MCQ_FACTORIES.computeUiUxContrastOrFitts(domain, diff, variantSeed, rng);
      return DOMAIN_MCQ_FACTORIES.computeComplexityOrTree(domain, diff, variantSeed, rng);
    }
    return DOMAIN_MCQ_FACTORIES.computeComplexityOrTree(domain, diff, variantSeed, rng);
  }

  // =========================================================================
  // 2. CODING PROBLEM BANK NORMALIZER + 2 EASY / 2 MEDIUM / 1 HARD ENGINE
  // =========================================================================

  // Curated Hard & Medium & Easy cross-domain coding problems so EVERY domain
  // has rich multi-attempt pools with real solvers & multi-language solutions.
  function createParametricCodingProblem(domain, difficulty, variantIdx) {
    // Rich catalog of authentic parametric coding problems spanning Easy, Medium, Hard
    // Each problem has: domain tag + customized title/context, exact solver, real 4-lang solutionCode, 3 visible + 3 hidden test cases.
    const cleanDom = domain.replace(/\s*\([^)]*\)/g, '').trim();
    const k = variantIdx; // 1..N

    if (difficulty === 'Easy') {
      const templates = [
        () => {
          const threshold = 50 + (k * 7) % 45;
          const id = `dyn_e_thresh_${k}`;
          return {
            id,
            title: `${cleanDom}: Threshold SLA Compliance Counter (#${k})`,
            platform: 'HackerRank Domain Warmup',
            difficulty: 'Easy',
            category: `${cleanDom} Fundamentals`,
            description: `Given an integer array of telemetry metrics <code>metrics</code>, count how many readings strictly meet or exceed the SLA threshold <code>${threshold}</code>.`,
            inputFormat: `Parameter <code>metrics</code> (array of integers).`,
            outputFormat: `Return an integer count of elements &gt;= ${threshold}.`,
            constraints: ['0 <= metrics.length <= 10^4', '-10^5 <= metrics[i] <= 10^5'],
            starterCode: {
              javascript: `function solve(metrics) {\n    // Return count of readings >= ${threshold}\n    return 0;\n}`,
              python: `def solve(metrics: list) -> int:\n    # Return count of readings >= ${threshold}\n    return 0`,
              java: `class Solution {\n    public int solve(int[] metrics) {\n        return 0;\n    }\n}`,
              cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& metrics) {\n        return 0;\n    }\n};`
            },
            solutionCode: {
              javascript: `function solve(metrics) {\n    let count = 0;\n    for (const v of metrics) if (v >= ${threshold}) count++;\n    return count;\n}`,
              python: `def solve(metrics: list) -> int:\n    return sum(1 for v in metrics if v >= ${threshold})`,
              java: `class Solution {\n    public int solve(int[] metrics) {\n        int c = 0;\n        for (int v : metrics) if (v >= ${threshold}) c++;\n        return c;\n    }\n}`,
              cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& metrics) {\n        int c = 0;\n        for (int v : metrics) if (v >= ${threshold}) c++;\n        return c;\n    }\n};`
            },
            solver: function (input) {
              const arr = input.metrics || [];
              let c = 0;
              for (let i = 0; i < arr.length; i++) if (arr[i] >= threshold) c++;
              return c;
            },
            visibleTestCases: [
              { id: 'v1', label: 'Sample Case 1', input: { metrics: [threshold - 10, threshold, threshold + 15, threshold - 1] }, expectedOutput: 2, explanation: `${threshold} and ${threshold + 15} are >= ${threshold}.` },
              { id: 'v2', label: 'Sample Case 2', input: { metrics: [threshold + 1, threshold + 5, threshold + 10] }, expectedOutput: 3, explanation: `All 3 entries meet threshold ${threshold}.` },
              { id: 'v3', label: 'Sample Case 3 (Boundary)', input: { metrics: [threshold - 1, threshold - 20, threshold] }, expectedOutput: 1, explanation: `Exact boundary ${threshold} counts.` }
            ],
            hiddenTestCases: [
              { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { metrics: [] }, expectedOutput: 0 },
              { id: 'h2', label: 'Hidden Case 2 (None Passing)', input: { metrics: [0, 10, threshold - 1] }, expectedOutput: 0 },
              { id: 'h3', label: 'Hidden Case 3 (Mixed Negative/Positive)', input: { metrics: [-100, threshold, threshold + 100, threshold - 2, threshold] }, expectedOutput: 3 }
            ]
          };
        },
        () => {
          const factor = 2 + (k % 4);
          const id = `dyn_e_evenfilter_${k}`;
          return {
            id,
            title: `${cleanDom}: Divisible Batch Sum Accumulator (#${k})`,
            platform: 'CodeChef Practice',
            difficulty: 'Easy',
            category: `${cleanDom} Data Processing`,
            description: `Given an array of integer job IDs or weights <code>items</code>, compute the sum of all positive elements divisible by <code>${factor}</code>.`,
            inputFormat: `Parameter <code>items</code> (array of integers).`,
            outputFormat: `Return integer sum of items[i] &gt; 0 where items[i] % ${factor} === 0.`,
            constraints: ['0 <= items.length <= 10^4'],
            starterCode: {
              javascript: `function solve(items) {\n    return 0;\n}`,
              python: `def solve(items: list) -> int:\n    return 0`,
              java: `class Solution {\n    public int solve(int[] items) { return 0; }\n}`,
              cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& items) { return 0; }\n};`
            },
            solutionCode: {
              javascript: `function solve(items) {\n    let s = 0;\n    for (const x of items) if (x > 0 && x % ${factor} === 0) s += x;\n    return s;\n}`,
              python: `def solve(items: list) -> int:\n    return sum(x for x in items if x > 0 and x % ${factor} == 0)`,
              java: `class Solution {\n    public int solve(int[] items) {\n        int s = 0;\n        for (int x : items) if (x > 0 && x % ${factor} == 0) s += x;\n        return s;\n    }\n}`,
              cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& items) {\n        int s = 0;\n        for (int x : items) if (x > 0 && x % ${factor} == 0) s += x;\n        return s;\n    }\n};`
            },
            solver: function (input) {
              return (input.items || []).reduce((acc, x) => acc + (x > 0 && x % factor === 0 ? x : 0), 0);
            },
            visibleTestCases: [
              { id: 'v1', label: 'Sample Case 1', input: { items: [factor, factor + 1, factor * 3, -factor] }, expectedOutput: factor * 4, explanation: `Positive multiples of ${factor} are ${factor} and ${factor * 3}.` },
              { id: 'v2', label: 'Sample Case 2', input: { items: [1, 1, 7] }, expectedOutput: (1 % factor === 0 ? 2 : 0) + (7 % factor === 0 ? 7 : 0), explanation: `Only positive multiples of ${factor} contribute.` },
              { id: 'v3', label: 'Sample Case 3', input: { items: [factor * 2, 0, factor * 5] }, expectedOutput: factor * 7, explanation: `Zero is excluded; sum is ${factor * 7}.` }
            ],
            hiddenTestCases: [
              { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { items: [] }, expectedOutput: 0 },
              { id: 'h2', label: 'Hidden Case 2 (All negative)', input: { items: [-factor, -factor * 2] }, expectedOutput: 0 },
              { id: 'h3', label: 'Hidden Case 3 (Multiple entries)', input: { items: [factor, factor * 2, factor * 4, 13] }, expectedOutput: factor * 7 + (13 % factor === 0 ? 13 : 0) }
            ]
          };
        },
        () => {
          const cap = 10 + (k * 3) % 15;
          const id = `dyn_e_peak_${k}`;
          return {
            id,
            title: `${cleanDom}: Normalized Telemetry Clamper (#${k})`,
            platform: 'LeetCode Array Essentials',
            difficulty: 'Easy',
            category: `${cleanDom} Array Transform`,
            description: `Normalize each reading in <code>nums</code> by clamping values into the closed interval <code>[0, ${cap}]</code> (any value &lt; 0 becomes 0; any value &gt; ${cap} becomes ${cap}). Return the clamped array.`,
            inputFormat: `Parameter <code>nums</code> (array of integers).`,
            outputFormat: `Return clamped array of integers.`,
            constraints: ['0 <= nums.length <= 10^4'],
            starterCode: {
              javascript: `function solve(nums) {\n    return nums;\n}`,
              python: `def solve(nums: list) -> list:\n    return nums`,
              java: `class Solution {\n    public int[] solve(int[] nums) { return nums; }\n}`,
              cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums) { return nums; }\n};`
            },
            solutionCode: {
              javascript: `function solve(nums) {\n    return nums.map(x => Math.max(0, Math.min(${cap}, x)));\n}`,
              python: `def solve(nums: list) -> list:\n    return [max(0, min(${cap}, x)) for x in nums]`,
              java: `class Solution {\n    public int[] solve(int[] nums) {\n        int[] res = new int[nums.length];\n        for (int i = 0; i < nums.length; i++) res[i] = Math.max(0, Math.min(${cap}, nums[i]));\n        return res;\n    }\n}`,
              cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums) {\n        vector<int> res = nums;\n        for (int& x : res) x = max(0, min(${cap}, x));\n        return res;\n    }\n};`
            },
            solver: function (input) {
              return (input.nums || []).map(x => Math.max(0, Math.min(cap, x)));
            },
            visibleTestCases: [
              { id: 'v1', label: 'Sample Case 1', input: { nums: [-5, 4, cap + 12] }, expectedOutput: [0, 4, cap], explanation: `Clamps -5 -> 0 and ${cap + 12} -> ${cap}.` },
              { id: 'v2', label: 'Sample Case 2', input: { nums: [0, cap, 2] }, expectedOutput: [0, cap, 2], explanation: `In-range values remain unchanged.` },
              { id: 'v3', label: 'Sample Case 3', input: { nums: [-100, -1, 100] }, expectedOutput: [0, 0, cap], explanation: `Negative numbers become 0; 100 clamps to ${cap}.` }
            ],
            hiddenTestCases: [
              { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { nums: [] }, expectedOutput: [] },
              { id: 'h2', label: 'Hidden Case 2 (All upper)', input: { nums: [cap + 1, cap + 50] }, expectedOutput: [cap, cap] },
              { id: 'h3', label: 'Hidden Case 3 (Mixed)', input: { nums: [5, -3, cap - 1, cap + 3] }, expectedOutput: [5, 0, cap - 1, cap] }
            ]
          };
        }
      ];
      return templates[variantIdx % templates.length]();
    }

    if (difficulty === 'Medium') {
      const templates = [
        () => {
          const targetBonus = (k * 5) % 19;
          const id = `dyn_m_subarray_${k}`;
          return {
            id,
            title: `${cleanDom}: Contiguous Subarray Target Sum Counter (#${k})`,
            platform: 'LeetCode Medium #560 Variant',
            difficulty: 'Medium',
            category: `Prefix Sums & HashMaps`,
            description: `Given an integer array <code>nums</code> and integer <code>target</code>, return the total number of contiguous subarrays whose element sum equals <code>target + ${targetBonus}</code>.`,
            inputFormat: `Parameters <code>nums</code> (array of ints) and <code>target</code> (int).`,
            outputFormat: `Return integer count of matching contiguous subarrays in O(N) time.`,
            constraints: ['1 <= nums.length <= 2*10^4', '-1000 <= nums[i] <= 1000'],
            starterCode: {
              javascript: `function solve(nums, target) {\n    // Return number of contiguous subarrays summing to target + ${targetBonus}\n    return 0;\n}`,
              python: `def solve(nums: list, target: int) -> int:\n    return 0`,
              java: `import java.util.*;\nclass Solution {\n    public int solve(int[] nums, int target) { return 0; }\n}`,
              cpp: `#include <vector>\n#include <unordered_map>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& nums, int target) { return 0; }\n};`
            },
            solutionCode: {
              javascript: `function solve(nums, target) {\n    const goal = target + ${targetBonus};\n    const freq = new Map([[0, 1]]);\n    let sum = 0, ans = 0;\n    for (const x of nums) {\n        sum += x;\n        ans += freq.get(sum - goal) || 0;\n        freq.set(sum, (freq.get(sum) || 0) + 1);\n    }\n    return ans;\n}`,
              python: `def solve(nums: list, target: int) -> int:\n    goal = target + ${targetBonus}\n    freq = {0: 1}\n    s = ans = 0\n    for x in nums:\n        s += x\n        ans += freq.get(s - goal, 0)\n        freq[s] = freq.get(s, 0) + 1\n    return ans`,
              java: `import java.util.*;\nclass Solution {\n    public int solve(int[] nums, int target) {\n        int goal = target + ${targetBonus}, s = 0, ans = 0;\n        Map<Integer, Integer> freq = new HashMap<>();\n        freq.put(0, 1);\n        for (int x : nums) {\n            s += x;\n            ans += freq.getOrDefault(s - goal, 0);\n            freq.put(s, freq.getOrDefault(s, 0) + 1);\n        }\n        return ans;\n    }\n}`,
              cpp: `#include <vector>\n#include <unordered_map>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& nums, int target) {\n        int goal = target + ${targetBonus}, s = 0, ans = 0;\n        unordered_map<int, int> freq;\n        freq[0] = 1;\n        for (int x : nums) {\n            s += x;\n            if (freq.count(s - goal)) ans += freq[s - goal];\n            freq[s]++;\n        }\n        return ans;\n    }\n};`
            },
            solver: function (input) {
              const nums = input.nums || [];
              const goal = (input.target || 0) + targetBonus;
              const freq = new Map([[0, 1]]);
              let sum = 0, ans = 0;
              for (let i = 0; i < nums.length; i++) {
                sum += nums[i];
                ans += freq.get(sum - goal) || 0;
                freq.set(sum, (freq.get(sum) || 0) + 1);
              }
              return ans;
            },
            visibleTestCases: [
              { id: 'v1', label: 'Sample Case 1', input: { nums: [targetBonus + 1, 0, targetBonus + 1], target: 1 }, expectedOutput: 4, explanation: `Goal is ${1 + targetBonus}; zero element creates duplicate contiguous matches.` },
              { id: 'v2', label: 'Sample Case 2', input: { nums: [1, 2, 3], target: 6 - targetBonus }, expectedOutput: 1, explanation: `Goal is 6; full array sums to 6.` },
              { id: 'v3', label: 'Sample Case 3', input: { nums: [2, -2, 2, 3], target: 5 - targetBonus }, expectedOutput: 2, explanation: `Goal is 5; [2, -2, 2, 3] and [2, 3] match.` }
            ],
            hiddenTestCases: [
              { id: 'h1', label: 'Hidden Case 1 (All negatives)', input: { nums: [-1, -2, -3], target: -3 - targetBonus }, expectedOutput: 2 },
              { id: 'h2', label: 'Hidden Case 2 (Single element)', input: { nums: [targetBonus], target: 0 }, expectedOutput: 1 },
              { id: 'h3', label: 'Hidden Case 3 (No match)', input: { nums: [1, 1, 1], target: 10 }, expectedOutput: 0 }
            ]
          };
        },
        () => {
          const offset = 1 + (k % 5);
          const id = `dyn_m_topk_${k}`;
          return {
            id,
            title: `${cleanDom}: Top-K Frequent Signals Ranker (#${k})`,
            platform: 'NeetCode 150 / Heap Pattern',
            difficulty: 'Medium',
            category: `Frequency & Priority Queues`,
            description: `Given an array of telemetry error codes <code>nums</code>, return the top <code>k</code> most frequent codes sorted by descending frequency (tie-break by smaller numeric code ascending).`,
            inputFormat: `Parameters <code>nums</code> (int[]) and <code>k</code> (int >= 1).`,
            outputFormat: `Return array of top k integers.`,
            constraints: ['1 <= nums.length <= 10^4', '1 <= k <= unique(nums)'],
            starterCode: {
              javascript: `function solve(nums, k) {\n    return [];\n}`,
              python: `def solve(nums: list, k: int) -> list:\n    return []`,
              java: `import java.util.*;\nclass Solution {\n    public int[] solve(int[] nums, int k) { return new int[0]; }\n}`,
              cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums, int k) { return {}; }\n};`
            },
            solutionCode: {
              javascript: `function solve(nums, k) {\n    const freq = new Map();\n    for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);\n    return Array.from(freq.keys())\n        .sort((a, b) => (freq.get(b) - freq.get(a)) || (a - b))\n        .slice(0, k);\n}`,
              python: `from collections import Counter\ndef solve(nums: list, k: int) -> list:\n    c = Counter(nums)\n    return [num for num, _ in sorted(c.items(), key=lambda p: (-p[1], p[0]))[:k]]`,
              java: `import java.util.*;\nclass Solution {\n    public int[] solve(int[] nums, int k) {\n        Map<Integer, Integer> c = new HashMap<>();\n        for (int x : nums) c.put(x, c.getOrDefault(x, 0) + 1);\n        List<Integer> keys = new ArrayList<>(c.keySet());\n        keys.sort((a, b) -> !c.get(a).equals(c.get(b)) ? c.get(b) - c.get(a) : a - b);\n        int[] res = new int[k];\n        for (int i = 0; i < k; i++) res[i] = keys.get(i);\n        return res;\n    }\n}`,
              cpp: `#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums, int k) {\n        unordered_map<int, int> c;\n        for (int x : nums) c[x]++;\n        vector<int> keys;\n        for (auto& kv : c) keys.push_back(kv.first);\n        sort(keys.begin(), keys.end(), [&](int a, int b) {\n            return c[a] != c[b] ? c[a] > c[b] : a < b;\n        });\n        keys.resize(k);\n        return keys;\n    }\n};`
            },
            solver: function (input) {
              const nums = input.nums || [];
              const freq = new Map();
              for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
              return Array.from(freq.keys())
                .sort((a, b) => (freq.get(b) - freq.get(a)) || (a - b))
                .slice(0, input.k || 1);
            },
            visibleTestCases: [
              { id: 'v1', label: 'Sample Case 1', input: { nums: [1, 1, 1, 2, 2, 3], k: 2 }, expectedOutput: [1, 2], explanation: `1 appears 3x, 2 appears 2x.` },
              { id: 'v2', label: 'Sample Case 2 (Tie Break)', input: { nums: [5, 5, 2, 2, 9], k: 2 }, expectedOutput: [2, 5], explanation: `Both 2 and 5 appear 2x; smaller code 2 comes first.` },
              { id: 'v3', label: 'Sample Case 3', input: { nums: [offset, offset + 10, offset + 10], k: 1 }, expectedOutput: [offset + 10], explanation: `${offset + 10} appears most frequently.` }
            ],
            hiddenTestCases: [
              { id: 'h1', label: 'Hidden Case 1 (Single unique)', input: { nums: [7, 7, 7], k: 1 }, expectedOutput: [7] },
              { id: 'h2', label: 'Hidden Case 2 (All k)', input: { nums: [4, 2, 2, 4, 9], k: 3 }, expectedOutput: [2, 4, 9] },
              { id: 'h3', label: 'Hidden Case 3 (Negatives)', input: { nums: [-1, -1, -5, -5, -5], k: 2 }, expectedOutput: [-5, -1] }
            ]
          };
        },
        () => {
          const id = `dyn_m_intervals_${k}`;
          return {
            id,
            title: `${cleanDom}: Overlapping Maintenance Windows Merger (#${k})`,
            platform: 'Codeforces / LeetCode #56',
            difficulty: 'Medium',
            category: `Intervals & Sorting`,
            description: `Given an array of maintenance intervals <code>intervals</code> where each entry is <code>[start, end]</code>, merge all overlapping intervals and return the merged sorted list.`,
            inputFormat: `Parameter <code>intervals</code> (2D int array).`,
            outputFormat: `Return merged sorted array of non-overlapping intervals.`,
            constraints: ['1 <= intervals.length <= 10^4', '0 <= start <= end <= 10^5'],
            starterCode: {
              javascript: `function solve(intervals) {\n    return intervals;\n}`,
              python: `def solve(intervals: list) -> list:\n    return intervals`,
              java: `import java.util.*;\nclass Solution {\n    public int[][] solve(int[][] intervals) { return intervals; }\n}`,
              cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    vector<vector<int>> solve(vector<vector<int>>& intervals) { return intervals; }\n};`
            },
            solutionCode: {
              javascript: `function solve(intervals) {\n    if (!intervals.length) return [];\n    const sorted = intervals.map(x => [x[0], x[1]]).sort((a, b) => a[0] - b[0]);\n    const res = [sorted[0]];\n    for (let i = 1; i < sorted.length; i++) {\n        const last = res[res.length - 1];\n        if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);\n        else res.push(sorted[i]);\n    }\n    return res;\n}`,
              python: `def solve(intervals: list) -> list:\n    if not intervals:\n        return []\n    intervals = sorted(intervals, key=lambda x: x[0])\n    res = [list(intervals[0])]\n    for s, e in intervals[1:]:\n        if s <= res[-1][1]:\n            res[-1][1] = max(res[-1][1], e)\n        else:\n            res.append([s, e])\n    return res`,
              java: `import java.util.*;\nclass Solution {\n    public int[][] solve(int[][] intervals) {\n        if (intervals.length == 0) return new int[0][];\n        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));\n        List<int[]> res = new ArrayList<>();\n        res.add(new int[]{intervals[0][0], intervals[0][1]});\n        for (int i = 1; i < intervals.length; i++) {\n            int[] last = res.get(res.size() - 1);\n            if (intervals[i][0] <= last[1]) last[1] = Math.max(last[1], intervals[i][1]);\n            else res.add(new int[]{intervals[i][0], intervals[i][1]});\n        }\n        return res.toArray(new int[0][]);\n    }\n}`,
              cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    vector<vector<int>> solve(vector<vector<int>>& iv) {\n        if (iv.empty()) return {};\n        sort(iv.begin(), iv.end());\n        vector<vector<int>> res = { iv[0] };\n        for (size_t i = 1; i < iv.size(); i++) {\n            if (iv[i][0] <= res.back()[1]) res.back()[1] = max(res.back()[1], iv[i][1]);\n            else res.push_back(iv[i]);\n        }\n        return res;\n    }\n};`
            },
            solver: function (input) {
              const intervals = input.intervals || [];
              if (!intervals.length) return [];
              const sorted = intervals.map(x => [x[0], x[1]]).sort((a, b) => a[0] - b[0]);
              const res = [sorted[0]];
              for (let i = 1; i < sorted.length; i++) {
                const last = res[res.length - 1];
                if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);
                else res.push(sorted[i]);
              }
              return res;
            },
            visibleTestCases: [
              { id: 'v1', label: 'Sample Case 1', input: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] }, expectedOutput: [[1, 6], [8, 10], [15, 18]], explanation: `[1,3] & [2,6] merge into [1,6].` },
              { id: 'v2', label: 'Sample Case 2 (Touching Edges)', input: { intervals: [[1, 4], [4, 5]] }, expectedOutput: [[1, 5]], explanation: `Touching endpoints [1,4] and [4,5] merge.` },
              { id: 'v3', label: 'Sample Case 3 (Unsorted)', input: { intervals: [[5, 9], [1, 3], [2, 6]] }, expectedOutput: [[1, 9]], explanation: `Sorts first, yielding [1, 9].` }
            ],
            hiddenTestCases: [
              { id: 'h1', label: 'Hidden Case 1 (Contained)', input: { intervals: [[1, 10], [2, 5], [7, 8]] }, expectedOutput: [[1, 10]] },
              { id: 'h2', label: 'Hidden Case 2 (Disjoint)', input: { intervals: [[1, 2], [4, 5], [7, 8]] }, expectedOutput: [[1, 2], [4, 5], [7, 8]] },
              { id: 'h3', label: 'Hidden Case 3 (Single)', input: { intervals: [[3, 3]] }, expectedOutput: [[3, 3]] }
            ]
          };
        }
      ];
      return templates[variantIdx % templates.length]();
    }

    // HARD PROBLEMS: Real algorithmic depth (O(N) monotonic deque, O(M+N) DP, Median/Partition, Edit Distance, Coin/Knapsack)
    const hardTemplates = [
      () => {
        const id = `dyn_h_slidingmax_${k}`;
        return {
          id,
          title: `${cleanDom}: Sliding Window Peak Telemetry Maximum (#${k})`,
          platform: 'LeetCode Hard #239 / Deque',
          difficulty: 'Hard',
          category: `Monotonic Deque Optimization`,
          description: `Given an array of real-time system latency samples <code>nums</code> and a sliding window size <code>k</code>, compute the maximum value inside every contiguous window of length <code>k</code> as it shifts one position right in O(N) time.`,
          inputFormat: `Parameters <code>nums</code> (int[]) and integer <code>k</code> (1 &lt;= k &lt;= nums.length).`,
          outputFormat: `Return array of window maxima.`,
          constraints: ['1 <= nums.length <= 10^5', 'Must run in O(N) avoiding O(N*k) brute force'],
          starterCode: {
            javascript: `function solve(nums, k) {\n    // Use a monotonic decreasing deque of indices\n    return [];\n}`,
            python: `from collections import deque\ndef solve(nums: list, k: int) -> list:\n    return []`,
            java: `import java.util.*;\nclass Solution {\n    public int[] solve(int[] nums, int k) { return new int[0]; }\n}`,
            cpp: `#include <vector>\n#include <deque>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums, int k) { return {}; }\n};`
          },
          solutionCode: {
            javascript: `function solve(nums, k) {\n    const dq = [], res = [];\n    for (let i = 0; i < nums.length; i++) {\n        while (dq.length && dq[0] <= i - k) dq.shift();\n        while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();\n        dq.push(i);\n        if (i >= k - 1) res.push(nums[dq[0]]);\n    }\n    return res;\n}`,
            python: `from collections import deque\ndef solve(nums: list, k: int) -> list:\n    dq, res = deque(), []\n    for i, x in enumerate(nums):\n        while dq and dq[0] <= i - k:\n            dq.popleft()\n        while dq and nums[dq[-1]] <= x:\n            dq.pop()\n        dq.append(i)\n        if i >= k - 1:\n            res.append(nums[dq[0]])\n    return res`,
            java: `import java.util.*;\nclass Solution {\n    public int[] solve(int[] nums, int k) {\n        Deque<Integer> dq = new ArrayDeque<>();\n        int[] res = new int[nums.length - k + 1];\n        int idx = 0;\n        for (int i = 0; i < nums.length; i++) {\n            while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();\n            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();\n            dq.offerLast(i);\n            if (i >= k - 1) res[idx++] = nums[dq.peekFirst()];\n        }\n        return res;\n    }\n}`,
            cpp: `#include <vector>\n#include <deque>\nusing namespace std;\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums, int k) {\n        deque<int> dq;\n        vector<int> res;\n        for (int i = 0; i < (int)nums.size(); i++) {\n            while (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n            while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();\n            dq.push_back(i);\n            if (i >= k - 1) res.push_back(nums[dq.front()]);\n        }\n        return res;\n    }\n};`
          },
          solver: function (input) {
            const nums = input.nums || [];
            const win = input.k || 1;
            const dq = [], res = [];
            for (let i = 0; i < nums.length; i++) {
              while (dq.length && dq[0] <= i - win) dq.shift();
              while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
              dq.push(i);
              if (i >= win - 1) res.push(nums[dq[0]]);
            }
            return res;
          },
          visibleTestCases: [
            { id: 'v1', label: 'Sample Case 1', input: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }, expectedOutput: [3, 3, 5, 5, 6, 7], explanation: `Sliding windows of size 3 yield max [3, 3, 5, 5, 6, 7].` },
            { id: 'v2', label: 'Sample Case 2', input: { nums: [9, 11], k: 2 }, expectedOutput: [11], explanation: `Single full window max is 11.` },
            { id: 'v3', label: 'Sample Case 3', input: { nums: [4, -2, 7, 1, 9], k: 1 }, expectedOutput: [4, -2, 7, 1, 9], explanation: `Window size 1 returns original elements.` }
          ],
          hiddenTestCases: [
            { id: 'h1', label: 'Hidden Case 1 (Strictly Decreasing)', input: { nums: [10, 8, 6, 4, 2], k: 3 }, expectedOutput: [10, 8, 6] },
            { id: 'h2', label: 'Hidden Case 2 (All Equal Negatives)', input: { nums: [-5, -5, -5, -5], k: 2 }, expectedOutput: [-5, -5, -5] },
            { id: 'h3', label: 'Hidden Case 3 (Full Length Window)', input: { nums: [2, 99, 4, 18, 7], k: 5 }, expectedOutput: [99] }
          ]
        };
      },
      () => {
        const id = `dyn_h_editdist_${k}`;
        return {
          id,
          title: `${cleanDom}: Minimum Levenshtein Schema/String Edit Distance (#${k})`,
          platform: 'LeetCode Hard #72 / Dynamic Programming',
          difficulty: 'Hard',
          category: `2D Dynamic Programming`,
          description: `Given two strings <code>word1</code> and <code>word2</code>, compute the minimum number of single-character operations (insert, delete, or replace) required to transform <code>word1</code> into <code>word2</code>.`,
          inputFormat: `Parameters <code>word1</code> (string) and <code>word2</code> (string).`,
          outputFormat: `Return minimum integer edit operations.`,
          constraints: ['0 <= word1.length, word2.length <= 500'],
          starterCode: {
            javascript: `function solve(word1, word2) {\n    // Implement Levenshtein DP\n    return 0;\n}`,
            python: `def solve(word1: str, word2: str) -> int:\n    return 0`,
            java: `class Solution {\n    public int solve(String word1, String word2) { return 0; }\n}`,
            cpp: `#include <string>\n#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(string w1, string w2) { return 0; }\n};`
          },
          solutionCode: {
            javascript: `function solve(word1, word2) {\n    const m = word1.length, n = word2.length;\n    const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0)));\n    for (let i = 1; i <= m; i++) {\n        for (let j = 1; j <= n; j++) {\n            if (word1[i - 1] === word2[j - 1]) dp[i][j] = dp[i - 1][j - 1];\n            else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);\n        }\n    }\n    return dp[m][n];\n}`,
            python: `def solve(word1: str, word2: str) -> int:\n    m, n = len(word1), len(word2)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(m + 1): dp[i][0] = i\n    for j in range(n + 1): dp[0][j] = j\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if word1[i - 1] == word2[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1]\n            else:\n                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])\n    return dp[m][n]`,
            java: `class Solution {\n    public int solve(String w1, String w2) {\n        int m = w1.length(), n = w2.length();\n        int[][] dp = new int[m + 1][n + 1];\n        for (int i = 0; i <= m; i++) dp[i][0] = i;\n        for (int j = 0; j <= n; j++) dp[0][j] = j;\n        for (int i = 1; i <= m; i++)\n            for (int j = 1; j <= n; j++)\n                dp[i][j] = w1.charAt(i - 1) == w2.charAt(j - 1) ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));\n        return dp[m][n];\n    }\n}`,
            cpp: `#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(string w1, string w2) {\n        int m = w1.size(), n = w2.size();\n        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));\n        for (int i = 0; i <= m; i++) dp[i][0] = i;\n        for (int j = 0; j <= n; j++) dp[0][j] = j;\n        for (int i = 1; i <= m; i++)\n            for (int j = 1; j <= n; j++)\n                dp[i][j] = w1[i-1] == w2[j-1] ? dp[i-1][j-1] : 1 + min({dp[i-1][j-1], dp[i-1][j], dp[i][j-1]});\n        return dp[m][n];\n    }\n};`
          },
          solver: function (input) {
            const w1 = String(input.word1 || ''), w2 = String(input.word2 || '');
            const m = w1.length, n = w2.length;
            const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0)));
            for (let i = 1; i <= m; i++) {
              for (let j = 1; j <= n; j++) {
                if (w1[i - 1] === w2[j - 1]) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
              }
            }
            return dp[m][n];
          },
          visibleTestCases: [
            { id: 'v1', label: 'Sample Case 1', input: { word1: 'horse', word2: 'ros' }, expectedOutput: 3, explanation: `horse -> rorse -> rose -> ros (3 ops).` },
            { id: 'v2', label: 'Sample Case 2', input: { word1: 'intention', word2: 'execution' }, expectedOutput: 5, explanation: `Minimum 5 edits required.` },
            { id: 'v3', label: 'Sample Case 3 (Empty Source)', input: { word1: '', word2: 'abc' }, expectedOutput: 3, explanation: `3 insertions required.` }
          ],
          hiddenTestCases: [
            { id: 'h1', label: 'Hidden Case 1 (Identical)', input: { word1: 'skillbridge', word2: 'skillbridge' }, expectedOutput: 0 },
            { id: 'h2', label: 'Hidden Case 2 (Both Empty)', input: { word1: '', word2: '' }, expectedOutput: 0 },
            { id: 'h3', label: 'Hidden Case 3 (Single Char)', input: { word1: 'a', word2: 'b' }, expectedOutput: 1 }
          ]
        };
      },
      () => {
        const id = `dyn_h_trapwater_${k}`;
        return {
          id,
          title: `${cleanDom}: Buffer Capacity / Elevation Rainwater Collector (#${k})`,
          platform: 'LeetCode Hard #42 / Two Pointers',
          difficulty: 'Hard',
          category: `Two Pointers O(1) Space`,
          description: `Given an array <code>height</code> representing non-negative buffer/barrier heights of width 1, compute the total volume trapped between barriers after saturation using O(N) time and O(1) auxiliary space.`,
          inputFormat: `Parameter <code>height</code> (non-negative int[]).`,
          outputFormat: `Return integer trapped units.`,
          constraints: ['0 <= height.length <= 2*10^4'],
          starterCode: {
            javascript: `function solve(height) {\n    return 0;\n}`,
            python: `def solve(height: list) -> int:\n    return 0`,
            java: `class Solution {\n    public int solve(int[] height) { return 0; }\n}`,
            cpp: `#include <vector>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& height) { return 0; }\n};`
          },
          solutionCode: {
            javascript: `function solve(height) {\n    let l = 0, r = height.length - 1, lMax = 0, rMax = 0, ans = 0;\n    while (l < r) {\n        if (height[l] < height[r]) {\n            lMax = Math.max(lMax, height[l]);\n            ans += lMax - height[l++];\n        } else {\n            rMax = Math.max(rMax, height[r]);\n            ans += rMax - height[r--];\n        }\n    }\n    return ans;\n}`,
            python: `def solve(height: list) -> int:\n    l, r, lm, rm, ans = 0, len(height) - 1, 0, 0, 0\n    while l < r:\n        if height[l] < height[r]:\n            lm = max(lm, height[l])\n            ans += lm - height[l]\n            l += 1\n        else:\n            rm = max(rm, height[r])\n            ans += rm - height[r]\n            r -= 1\n    return ans`,
            java: `class Solution {\n    public int solve(int[] h) {\n        int l = 0, r = h.length - 1, lm = 0, rm = 0, ans = 0;\n        while (l < r) {\n            if (h[l] < h[r]) { lm = Math.max(lm, h[l]); ans += lm - h[l++]; }\n            else { rm = Math.max(rm, h[r]); ans += rm - h[r--]; }\n        }\n        return ans;\n    }\n}`,
            cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& h) {\n        int l = 0, r = (int)h.size() - 1, lm = 0, rm = 0, ans = 0;\n        while (l < r) {\n            if (h[l] < h[r]) { lm = max(lm, h[l]); ans += lm - h[l++]; }\n            else { rm = max(rm, h[r]); ans += rm - h[r--]; }\n        }\n        return ans;\n    }\n};`
          },
          solver: function (input) {
            const h = input.height || [];
            let l = 0, r = h.length - 1, lm = 0, rm = 0, ans = 0;
            while (l < r) {
              if (h[l] < h[r]) {
                lm = Math.max(lm, h[l]);
                ans += lm - h[l++];
              } else {
                rm = Math.max(rm, h[r]);
                ans += rm - h[r--];
              }
            }
            return ans;
          },
          visibleTestCases: [
            { id: 'v1', label: 'Sample Case 1', input: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }, expectedOutput: 6, explanation: `Classic elevation map traps 6 total units.` },
            { id: 'v2', label: 'Sample Case 2', input: { height: [4, 2, 0, 3, 2, 5] }, expectedOutput: 9, explanation: `Trapped units: 2 + 4 + 1 + 2 = 9.` },
            { id: 'v3', label: 'Sample Case 3 (Flat)', input: { height: [3, 3, 3] }, expectedOutput: 0, explanation: `Uniform height traps 0 units.` }
          ],
          hiddenTestCases: [
            { id: 'h1', label: 'Hidden Case 1 (Monotonic)', input: { height: [1, 2, 3, 4, 5] }, expectedOutput: 0 },
            { id: 'h2', label: 'Hidden Case 2 (Empty/Short)', input: { height: [5, 1] }, expectedOutput: 0 },
            { id: 'h3', label: 'Hidden Case 3 (Twin Peaks)', input: { height: [5, 0, 0, 0, 5] }, expectedOutput: 15 }
          ]
        };
      },
      () => {
        const id = `dyn_h_lis_${k}`;
        return {
          id,
          title: `${cleanDom}: Strict Longest Increasing Subsequence Length O(N log N) (#${k})`,
          platform: 'Codeforces / Patience Sorting',
          difficulty: 'Hard',
          category: `Binary Search + DP`,
          description: `Given an unsorted sequence <code>nums</code>, compute the length of the longest strictly increasing subsequence using <code>O(N log N)</code> patience-sorting binary search.`,
          inputFormat: `Parameter <code>nums</code> (int[]).`,
          outputFormat: `Return integer length of strictly increasing LIS.`,
          constraints: ['0 <= nums.length <= 25000'],
          starterCode: {
            javascript: `function solve(nums) {\n    return 0;\n}`,
            python: `from bisect import bisect_left\ndef solve(nums: list) -> int:\n    return 0`,
            java: `import java.util.*;\nclass Solution {\n    public int solve(int[] nums) { return 0; }\n}`,
            cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& nums) { return 0; }\n};`
          },
          solutionCode: {
            javascript: `function solve(nums) {\n    const tails = [];\n    for (const x of nums) {\n        let l = 0, r = tails.length;\n        while (l < r) {\n            const m = (l + r) >> 1;\n            if (tails[m] < x) l = m + 1;\n            else r = m;\n        }\n        tails[l] = x;\n    }\n    return tails.length;\n}`,
            python: `from bisect import bisect_left\ndef solve(nums: list) -> int:\n    tails = []\n    for x in nums:\n        idx = bisect_left(tails, x)\n        if idx == len(tails): tails.append(x)\n        else: tails[idx] = x\n    return len(tails)`,
            java: `import java.util.*;\nclass Solution {\n    public int solve(int[] nums) {\n        int[] tails = new int[nums.length];\n        int len = 0;\n        for (int x : nums) {\n            int idx = Arrays.binarySearch(tails, 0, len, x);\n            if (idx < 0) idx = -(idx + 1);\n            tails[idx] = x;\n            if (idx == len) len++;\n        }\n        return len;\n    }\n}`,
            cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& nums) {\n        vector<int> tails;\n        for (int x : nums) {\n            auto it = lower_bound(tails.begin(), tails.end(), x);\n            if (it == tails.end()) tails.push_back(x);\n            else *it = x;\n        }\n        return tails.size();\n    }\n};`
          },
          solver: function (input) {
            const tails = [];
            for (const x of (input.nums || [])) {
              let l = 0, r = tails.length;
              while (l < r) {
                const m = (l + r) >> 1;
                if (tails[m] < x) l = m + 1;
                else r = m;
              }
              tails[l] = x;
            }
            return tails.length;
          },
          visibleTestCases: [
            { id: 'v1', label: 'Sample Case 1', input: { nums: [10, 9, 2, 5, 3, 7, 101, 18] }, expectedOutput: 4, explanation: `LIS is [2, 3, 7, 101] of length 4.` },
            { id: 'v2', label: 'Sample Case 2', input: { nums: [0, 1, 0, 3, 2, 3] }, expectedOutput: 4, explanation: `LIS is [0, 1, 2, 3].` },
            { id: 'v3', label: 'Sample Case 3 (Strict)', input: { nums: [7, 7, 7, 7] }, expectedOutput: 1, explanation: `Strictly increasing requires > so length is 1.` }
          ],
          hiddenTestCases: [
            { id: 'h1', label: 'Hidden Case 1 (Empty)', input: { nums: [] }, expectedOutput: 0 },
            { id: 'h2', label: 'Hidden Case 2 (Descending)', input: { nums: [9, 7, 5, 3, 1] }, expectedOutput: 1 },
            { id: 'h3', label: 'Hidden Case 3 (Negatives)', input: { nums: [-10, -3, -8, -2, 0, 5] }, expectedOutput: 5 }
          ]
        };
      },
      () => {
        const id = `dyn_h_kclosest_${k}`;
        return {
          id,
          title: `${cleanDom}: Weighted Scheduling Max Profit Job Planner (#${k})`,
          platform: 'LeetCode Hard #1235 / Binary Search DP',
          difficulty: 'Hard',
          category: `Interval Scheduling DP`,
          description: `Given jobs defined by arrays <code>startTime</code>, <code>endTime</code>, and <code>profit</code>, select non-overlapping jobs (a job ending at t allows starting another at t) to maximize total profit.`,
          inputFormat: `Parameters <code>startTime</code>, <code>endTime</code>, and <code>profit</code> (equal-length int arrays).`,
          outputFormat: `Return maximum achievable integer profit.`,
          constraints: ['1 <= profit.length <= 10^4'],
          starterCode: {
            javascript: `function solve(startTime, endTime, profit) {\n    return 0;\n}`,
            python: `from bisect import bisect_right\ndef solve(startTime: list, endTime: list, profit: list) -> int:\n    return 0`,
            java: `import java.util.*;\nclass Solution {\n    public int solve(int[] startTime, int[] endTime, int[] profit) { return 0; }\n}`,
            cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& s, vector<int>& e, vector<int>& p) { return 0; }\n};`
          },
          solutionCode: {
            javascript: `function solve(startTime, endTime, profit) {\n    const jobs = startTime.map((s, i) => [s, endTime[i], profit[i]]).sort((a, b) => a[1] - b[1]);\n    const n = jobs.length;\n    const ends = jobs.map(j => j[1]);\n    const dp = new Array(n + 1).fill(0);\n    for (let i = 0; i < n; i++) {\n        const [s, , p] = jobs[i];\n        let l = 0, r = i;\n        while (l < r) {\n            const m = (l + r) >> 1;\n            if (ends[m] <= s) l = m + 1;\n            else r = m;\n        }\n        dp[i + 1] = Math.max(dp[i], dp[l] + p);\n    }\n    return dp[n];\n}`,
            python: `from bisect import bisect_right\ndef solve(startTime: list, endTime: list, profit: list) -> int:\n    jobs = sorted(zip(endTime, startTime, profit))\n    ends = [j[0] for j in jobs]\n    dp = [0] * (len(jobs) + 1)\n    for i, (e, s, p) in enumerate(jobs):\n        idx = bisect_right(ends, s, 0, i)\n        dp[i + 1] = max(dp[i], dp[idx] + p)\n    return dp[-1]`,
            java: `import java.util.*;\nclass Solution {\n    public int solve(int[] st, int[] et, int[] pr) {\n        int n = st.length;\n        int[][] jobs = new int[n][3];\n        for (int i = 0; i < n; i++) jobs[i] = new int[]{st[i], et[i], pr[i]};\n        Arrays.sort(jobs, (a, b) -> a[1] - b[1]);\n        int[] dp = new int[n + 1];\n        for (int i = 0; i < n; i++) {\n            int l = 0, r = i;\n            while (l < r) {\n                int m = (l + r) / 2;\n                if (jobs[m][1] <= jobs[i][0]) l = m + 1;\n                else r = m;\n            }\n            dp[i + 1] = Math.max(dp[i], dp[l] + jobs[i][2]);\n        }\n        return dp[n];\n    }\n}`,
            cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\nclass Solution {\npublic:\n    int solve(vector<int>& st, vector<int>& et, vector<int>& pr) {\n        int n = st.size();\n        vector<array<int, 3>> jobs(n);\n        for (int i = 0; i < n; i++) jobs[i] = {et[i], st[i], pr[i]};\n        sort(jobs.begin(), jobs.end());\n        vector<int> dp(n + 1, 0), ends(n);\n        for (int i = 0; i < n; i++) ends[i] = jobs[i][0];\n        for (int i = 0; i < n; i++) {\n            int idx = upper_bound(ends.begin(), ends.begin() + i, jobs[i][1]) - ends.begin();\n            dp[i + 1] = max(dp[i], dp[idx] + jobs[i][2]);\n        }\n        return dp[n];\n    }\n};`
          },
          solver: function (input) {
            const st = input.startTime || [], et = input.endTime || [], pr = input.profit || [];
            const jobs = st.map((s, i) => [s, et[i], pr[i]]).sort((a, b) => a[1] - b[1]);
            const n = jobs.length;
            const ends = jobs.map(j => j[1]);
            const dp = new Array(n + 1).fill(0);
            for (let i = 0; i < n; i++) {
              const s = jobs[i][0], p = jobs[i][2];
              let l = 0, r = i;
              while (l < r) {
                const m = (l + r) >> 1;
                if (ends[m] <= s) l = m + 1;
                else r = m;
              }
              dp[i + 1] = Math.max(dp[i], dp[l] + p);
            }
            return dp[n];
          },
          visibleTestCases: [
            { id: 'v1', label: 'Sample Case 1', input: { startTime: [1, 2, 3, 3], endTime: [3, 4, 5, 6], profit: [50, 10, 40, 70] }, expectedOutput: 120, explanation: `Pick jobs [1,3] (50) + [3,6] (70) = 120.` },
            { id: 'v2', label: 'Sample Case 2', input: { startTime: [1, 2, 3, 4, 6], endTime: [3, 5, 10, 6, 9], profit: [20, 20, 100, 70, 60] }, expectedOutput: 150, explanation: `Pick 20 + 70 + 60 = 150.` },
            { id: 'v3', label: 'Sample Case 3', input: { startTime: [1, 1, 1], endTime: [2, 3, 4], profit: [5, 6, 4] }, expectedOutput: 6, explanation: `All overlap; max single job is 6.` }
          ],
          hiddenTestCases: [
            { id: 'h1', label: 'Hidden Case 1 (Disjoint)', input: { startTime: [1, 5, 10], endTime: [4, 9, 12], profit: [10, 20, 30] }, expectedOutput: 60 },
            { id: 'h2', label: 'Hidden Case 2 (Single)', input: { startTime: [2], endTime: [8], profit: [42] }, expectedOutput: 42 },
            { id: 'h3', label: 'Hidden Case 3 (Skip Middle Trap)', input: { startTime: [1, 2, 4], endTime: [3, 5, 6], profit: [30, 50, 30] }, expectedOutput: 60 }
          ]
        };
      }
    ];
    return hardTemplates[variantIdx % hardTemplates.length]();
  }

  // Normalize any problem so it ALWAYS has exact 3 visible + 3 hidden test cases + clean newlines
  function normalizeCodingProblem(rawProb) {
    const prob = Object.assign({}, rawProb);
    prob.visibleTestCases = (rawProb.visibleTestCases || []).slice();
    prob.hiddenTestCases = (rawProb.hiddenTestCases || []).slice();

    // Unescape double-escaped \\n inside older starterCode/solutionCode entries
    const cleanCodeMap = (map) => {
      const out = {};
      if (!map) return out;
      for (const k of Object.keys(map)) {
        out[k] = typeof map[k] === 'string' ? map[k].replace(/\\n/g, '\n') : map[k];
      }
      return out;
    };
    prob.starterCode = cleanCodeMap(rawProb.starterCode);
    prob.solutionCode = cleanCodeMap(rawProb.solutionCode);

    // Ensure exact 3 visible example test cases
    if (prob.visibleTestCases.length < 3 && prob.visibleTestCases.length > 0 && typeof prob.solver === 'function') {
      const baseInput = JSON.parse(JSON.stringify(prob.visibleTestCases[0].input));
      // Derive a clean distinct 3rd sample case if second exists, otherwise tweak first safely or mirror edge variant
      const vCandidateInput = prob.hiddenTestCases.length > 0
        ? JSON.parse(JSON.stringify(prob.hiddenTestCases[prob.hiddenTestCases.length - 1].input))
        : baseInput;
      try {
        const expOut = prob.solver(JSON.parse(JSON.stringify(vCandidateInput)));
        prob.visibleTestCases.push({
          id: 'v3',
          label: 'Sample Case 3 (Edge Verify)',
          input: vCandidateInput,
          expectedOutput: expOut,
          explanation: 'Extended edge sample test case verified by SkillBridge evaluator.'
        });
      } catch (_) {}
    }
    while (prob.visibleTestCases.length < 3 && prob.visibleTestCases.length > 0) {
      const clone = JSON.parse(JSON.stringify(prob.visibleTestCases[0]));
      clone.id = 'v' + (prob.visibleTestCases.length + 1);
      clone.label = 'Sample Case ' + (prob.visibleTestCases.length + 1);
      prob.visibleTestCases.push(clone);
    }

    // Ensure exact 3 hidden test cases
    if (prob.hiddenTestCases.length < 3 && prob.visibleTestCases.length > 1 && typeof prob.solver === 'function') {
      const hCandidateInput = JSON.parse(JSON.stringify(prob.visibleTestCases[1].input));
      try {
        const expOut = prob.solver(JSON.parse(JSON.stringify(hCandidateInput)));
        prob.hiddenTestCases.push({
          id: 'h3',
          label: 'Hidden Case 3 (Regression Stress)',
          input: hCandidateInput,
          expectedOutput: expOut
        });
      } catch (_) {}
    }
    while (prob.hiddenTestCases.length < 3 && prob.hiddenTestCases.length > 0) {
      const clone = JSON.parse(JSON.stringify(prob.hiddenTestCases[0]));
      clone.id = 'h' + (prob.hiddenTestCases.length + 1);
      clone.label = 'Hidden Case ' + (prob.hiddenTestCases.length + 1);
      prob.hiddenTestCases.push(clone);
    }

    prob.visibleTestCases = prob.visibleTestCases.slice(0, 3);
    prob.hiddenTestCases = prob.hiddenTestCases.slice(0, 3);
    return prob;
  }

  // =========================================================================
  // 3. PUBLIC SESSION BUILDER: GUARANTEED NON-REPEATING PER USER + PER ATTEMPT
  // =========================================================================
  async function generateUniqueAssessmentSession(domain, options) {
    options = options || {};
    const store = global.SkillBridgeStore;
    const student = options.student || (store ? store.getCurrentStudent() : { id: 'anon' });
    const studentId = (student && student.id) || 'anon';
    const seen = store ? store.getSeenAssessmentItems(domain, studentId) : { mcqs: [], coding: [], attempts: 0 };
    const seenMcqSet = new Set(seen.mcqs || []);
    const seenCodingSet = new Set(seen.coding || []);

    // Unique seed combining student identity, domain, attempt number & high-entropy salt
    const attemptNum = seen.attempts || 0;
    const rng = createRng(`${studentId}|${domain}|${attemptNum}|${options.salt || Date.now()}`);

    // --- PART A: SELECT 20 NON-REPEATING MCQS (7 Easy, 8 Medium, 5 Hard) ---
    const domainMcqPool = (global.QUESTIONS && global.QUESTIONS[domain]) || { easy: [], medium: [], hard: [] };
    const liveExternal = options.skipNetwork ? [] : await fetchLiveCSQuestions(domain, seenMcqSet, rng);

    const pickByTier = (tierKey, diffLabel, needed, offsetSeed) => {
      const rawList = (domainMcqPool[tierKey] || []).map(q => Object.assign({
        difficulty: diffLabel,
        platform: q.platform || 'SkillBridge Curated'
      }, q));

      // Mix in any unseen live external CS questions matching this tier
      liveExternal.forEach(ext => {
        if (ext.difficulty === diffLabel) rawList.push(ext);
      });

      const unseenCurated = shuffleWithRng(rawList.filter(q => !seenMcqSet.has(q.id)), rng);
      const selected = [];
      for (let i = 0; i < unseenCurated.length && selected.length < needed; i++) {
        selected.push(unseenCurated[i]);
        seenMcqSet.add(unseenCurated[i].id);
      }

      // Dynamically synthesize non-repeating domain MCQs for remaining slots
      let guard = 0;
      let cursor = attemptNum * 25 + offsetSeed;
      while (selected.length < needed && guard < 200) {
        guard++;
        cursor++;
        const genQ = synthesizeDynamicMcq(domain, diffLabel, cursor, rng);
        if (!seenMcqSet.has(genQ.id)) {
          seenMcqSet.add(genQ.id);
          selected.push(genQ);
        }
      }
      return selected;
    };

    const easyMcqs = pickByTier('easy', 'Easy', 7, 100);
    const medMcqs = pickByTier('medium', 'Medium', 8, 500);
    const hardMcqs = pickByTier('hard', 'Hard', 5, 900);
    const finalMcqs = shuffleWithRng([...easyMcqs, ...medMcqs, ...hardMcqs], rng).slice(0, 20);

    // --- PART B: SELECT 5 NON-REPEATING CODING PROBLEMS (2 Easy, 2 Medium, 1 Hard) ---
    const curatedPool = ((global.DOMAIN_CODING_PROBLEMS && global.DOMAIN_CODING_PROBLEMS[domain]) || [])
      .map(normalizeCodingProblem);

    const pickCoding = (diffLabel, count, dynBase) => {
      const unseenCurated = shuffleWithRng(
        curatedPool.filter(p => p.difficulty === diffLabel && !seenCodingSet.has(p.id)),
        rng
      );
      const out = [];
      for (let i = 0; i < unseenCurated.length && out.length < count; i++) {
        out.push(unseenCurated[i]);
        seenCodingSet.add(unseenCurated[i].id);
      }

      let cursor = attemptNum * 10 + dynBase;
      let guard = 0;
      while (out.length < count && guard < 100) {
        guard++;
        cursor++;
        const rawDyn = createParametricCodingProblem(domain, diffLabel, cursor);
        // Scope ID by domain prefix so Java attempts never collide with Python seen history etc.
        rawDyn.id = `${domain.replace(/[^a-z0-9]/gi, '').slice(0, 5).toLowerCase()}_${rawDyn.id}`;
        if (!seenCodingSet.has(rawDyn.id)) {
          seenCodingSet.add(rawDyn.id);
          out.push(normalizeCodingProblem(rawDyn));
        }
      }
      return out;
    };

    const easyCoding = pickCoding('Easy', 2, 0);
    const medCoding = pickCoding('Medium', 2, 0);
    const hardCoding = pickCoding('Hard', 1, 0);
    // Strict order/mix: 2 Easy, 2 Medium, 1 Hard
    const finalCoding = [...easyCoding, ...medCoding, ...hardCoding];

    // Commit immediately to SkillBridgeStore so refresh / retry never repeats these items
    if (store && !options.dryRun) {
      store.markAssessmentItemsSeen(
        domain,
        finalMcqs.map(q => q.id),
        finalCoding.map(p => p.id),
        studentId
      );
    }

    return {
      domain,
      studentId,
      attemptNumber: attemptNum + 1,
      mcqs: finalMcqs,
      coding: finalCoding
    };
  }

  global.SkillBridgeAssessmentEngine = {
    generateUniqueAssessmentSession,
    normalizeCodingProblem,
    createParametricCodingProblem,
    synthesizeDynamicMcq
  };
})(typeof window !== 'undefined' ? window : global);
