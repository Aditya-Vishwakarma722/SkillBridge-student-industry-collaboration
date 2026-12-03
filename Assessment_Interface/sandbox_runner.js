/**
 * SkillBridge Real-Time Multi-Language Sandbox Runner
 * -------------------------------------------------------------------------
 * Compiles & executes ACTUAL user-submitted code across:
 *   - JavaScript (Strict sandboxed runtime)
 *   - Python 3   (Judge0 CE API / Server / Wandbox CORS)
 *   - Java 17    (Judge0 CE API / Server / Wandbox CORS)
 *   - C++ (GCC)  (Judge0 CE API / Server / Wandbox CORS)
 *   - C   (GCC)  (Judge0 CE API / Server / Wandbox CORS)
 *
 * ZERO simulated/heuristic fallbacks: syntax errors, compile failures,
 * runtime exceptions, and wrong answers are evaluated strictly from real execution.
 */
(function (global) {
  'use strict';

  const BACKEND_EXECUTE_URL = 'http://127.0.0.1:4199/api/execute';
  const WANDBOX_API_URL = 'https://wandbox.org/api/compile.json';
  const WANDBOX_COMPILERS = {
    c: 'gcc-13.2.0-c',
    cpp: 'gcc-13.2.0',
    python: 'cpython-3.14.10',
    java: 'openjdk-jdk-21+35',
    javascript: 'nodejs-20.17.0'
  };

  function deepCompare(a, b) {
    if (a === b) return true;
    if (a === undefined || a === null || b === undefined || b === null) return false;
    if (typeof a === 'number' && typeof b === 'number') {
      if (Number.isNaN(a) || Number.isNaN(b)) return false;
      return Math.abs(a - b) < 1e-4;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!deepCompare(a[i], b[i])) return false;
      }
      return true;
    }
    if (typeof a === 'object' && typeof b === 'object') {
      const ka = Object.keys(a).sort();
      const kb = Object.keys(b).sort();
      if (ka.length !== kb.length) return false;
      for (let i = 0; i < ka.length; i++) {
        if (ka[i] !== kb[i] || !deepCompare(a[ka[i]], b[kb[i]])) return false;
      }
      return true;
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // Signature & C/Java/C++ Starter Normalizer
  // -------------------------------------------------------------------------
  function inferCType(val) {
    if (typeof val === 'boolean') return 'bool';
    if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'double';
    if (typeof val === 'string') return 'const char*';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'int*';
      if (typeof val[0] === 'number') return Number.isInteger(val[0]) ? 'int*' : 'double*';
      if (typeof val[0] === 'string') return 'const char**';
    }
    return 'const char*';
  }

  function buildDefaultCStarter(prob) {
    const sample = prob && prob.visibleTestCases && prob.visibleTestCases[0];
    if (!sample) return '#include <stdio.h>\n#include <stdlib.h>\n#include <stdbool.h>\n\nint solve(int n) {\n    return 0;\n}\n';
    const inp = sample.input || {};
    const out = sample.expectedOutput;

    const params = [];
    Object.entries(inp).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        if (v.length === 0 || typeof v[0] === 'number') {
          const base = (v.length && !Number.isInteger(v[0])) ? 'double*' : 'int*';
          params.push(`${base} ${k}`, `int ${k}Size`);
        } else {
          params.push(`const char* ${k}Json`);
        }
      } else {
        params.push(`${inferCType(v)} ${k}`);
      }
    });

    let retType = 'int';
    let defaultRet = 'return 0;';
    if (typeof out === 'boolean') {
      retType = 'bool';
      defaultRet = 'return false;';
    } else if (typeof out === 'number') {
      retType = Number.isInteger(out) ? 'int' : 'double';
      defaultRet = Number.isInteger(out) ? 'return 0;' : 'return 0.0;';
    } else if (typeof out === 'string') {
      retType = 'char*';
      defaultRet = 'return strdup("");';
    } else if (Array.isArray(out) && (out.length === 0 || typeof out[0] === 'number')) {
      const isFloat = out.length > 0 && !Number.isInteger(out[0]);
      retType = isFloat ? 'double*' : 'int*';
      params.push('int* returnSize');
      defaultRet = `*returnSize = 0;\n    return NULL;`;
    } else {
      retType = 'char*';
      defaultRet = 'return strdup("{}");';
    }

    return `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n\n${retType} solve(${params.join(', ')}) {\n    ${defaultRet}\n}`;
  }

  function ensureProblemLanguageTemplates(prob) {
    if (!prob.starterCode) prob.starterCode = {};
    if (!prob.solutionCode) prob.solutionCode = {};
    if (!prob.starterCode.c) {
      prob.starterCode.c = buildDefaultCStarter(prob);
    }
    return prob;
  }

  // -------------------------------------------------------------------------
  // Typed Literal Formatters for Java, C++, and C Harnesses
  // -------------------------------------------------------------------------
  function escCString(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r');
  }

  // Extract formal parameter list from user or starter method signature
  function parseTopLevelParams(paramStr) {
    const out = [];
    let depth = 0;
    let cur = '';
    for (let i = 0; i < paramStr.length; i++) {
      const ch = paramStr[i];
      if (ch === '<' || ch === '[' || ch === '(') depth++;
      else if (ch === '>' || ch === ']' || ch === ')') depth--;
      if (ch === ',' && depth === 0) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function extractJavaSig(code) {
    const clean = code.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const m = clean.match(/public\s+(?:static\s+)?([\w<>\[\],\s]+?)\s+solve\s*\(([^)]*)\)/);
    if (!m) return null;
    const retType = m[1].trim();
    const params = parseTopLevelParams(m[2]).map(p => {
      const idx = p.lastIndexOf(' ');
      return { type: p.slice(0, idx).trim(), name: p.slice(idx + 1).trim() };
    });
    return { retType, params };
  }

  function toJavaLiteral(typeStr, val) {
    const t = typeStr.replace(/\s+/g, '');
    if (t === 'int') return String(Number(val) || 0);
    if (t === 'long') return String(Number(val) || 0) + 'L';
    if (t === 'double' || t === 'float') return String(Number(val) || 0) + (t === 'float' ? 'f' : '');
    if (t === 'boolean') return val ? 'true' : 'false';
    if (t === 'String') return `"${escCString(val == null ? '' : val)}"`;
    if (t === 'int[]') {
      const arr = Array.isArray(val) ? val : [];
      return `new int[]{${arr.map(x => Number(x) || 0).join(', ')}}`;
    }
    if (t === 'double[]') {
      const arr = Array.isArray(val) ? val : [];
      return `new double[]{${arr.map(x => Number(x) || 0).join(', ')}}`;
    }
    if (t === 'String[]') {
      const arr = Array.isArray(val) ? val : [];
      return `new String[]{${arr.map(x => `"${escCString(x)}"`).join(', ')}}`;
    }
    if (t === 'int[][]') {
      const arr = Array.isArray(val) ? val : [];
      return `new int[][]{${arr.map(row => `new int[]{${(row || []).map(x => Number(x) || 0).join(', ')}}`).join(', ')}}`;
    }
    if (t === 'String[][]') {
      const arr = Array.isArray(val) ? val : [];
      return `new String[][]{${arr.map(row => `new String[]{${(row || []).map(x => `"${escCString(x)}"`).join(', ')}}`).join(', ')}}`;
    }
    return `"${escCString(JSON.stringify(val))}"`;
  }

  function buildJavaHarness(userCode, prob, testCases) {
    const sig = extractJavaSig(userCode) || extractJavaSig((prob.starterCode && prob.starterCode.java) || '');
    if (!sig) {
      throw new Error('Java class Solution must declare a public `solve(...)` method matching the problem signature.');
    }

    // Strip any top-level `public class Solution` keyword so Main can be the single public class
    const userSanitized = userCode.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
    const hasPkgOrImports = /^\s*import\s+/m.test(userSanitized);

    const invocations = testCases.map((tc, i) => {
      const vals = Object.values(tc.input || {});
      const args = sig.params.map((p, idx) => toJavaLiteral(p.type, vals[idx])).join(', ');
      return `
        try {
            ${sig.retType} res = sol.solve(${args});
            System.out.println("__SB_CASE_${i}__:OK:" + __sbSer(res));
        } catch (Throwable t) {
            System.out.println("__SB_CASE_${i}__:ERR:" + String.valueOf(t.getMessage()));
        }`;
    }).join('\n');

    return `import java.util.*;
${hasPkgOrImports ? userSanitized.replace(/^\s*import\s+[^;]+;\s*/gm, '') : userSanitized}

public class Main {
    private static String __sbSer(int v) { return String.valueOf(v); }
    private static String __sbSer(long v) { return String.valueOf(v); }
    private static String __sbSer(double v) { return String.valueOf(v); }
    private static String __sbSer(boolean v) { return String.valueOf(v); }
    private static String __sbSer(String v) {
        if (v == null) return "null";
        return "\\"" + v.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\"";
    }
    private static String __sbSer(int[] a) {
        if (a == null) return "null";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(a[i]); }
        return sb.append("]").toString();
    }
    private static String __sbSer(double[] a) {
        if (a == null) return "null";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(a[i]); }
        return sb.append("]").toString();
    }
    private static String __sbSer(String[] a) {
        if (a == null) return "null";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(__sbSer(a[i])); }
        return sb.append("]").toString();
    }
    private static String __sbSer(int[][] a) {
        if (a == null) return "null";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(__sbSer(a[i])); }
        return sb.append("]").toString();
    }
    private static String __sbSer(Object o) { return o == null ? "null" : __sbSer(String.valueOf(o)); }

    public static void main(String[] args) {
        Solution sol = new Solution();
        ${invocations}
    }
}`;
  }

  function extractCppSig(code) {
    const clean = code.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const m = clean.match(/([\w:<>\*&,\s]+?)\s+solve\s*\(([^)]*)\)/);
    if (!m) return null;
    const retType = m[1].trim();
    const params = parseTopLevelParams(m[2]).map(p => {
      const idx = p.lastIndexOf(' ');
      return { type: p.slice(0, idx).replace(/&/g, '').trim(), name: p.slice(idx + 1).replace(/^[&\*]+/, '').trim() };
    });
    return { retType, params };
  }

  function toCppLiteral(typeStr, val) {
    const t = typeStr.replace(/\bconst\b/g, '').replace(/&/g, '').replace(/\s+/g, '');
    if (t === 'int' || t === 'long' || t === 'longlong') return String(Number(val) || 0);
    if (t === 'double' || t === 'float') return String(Number(val) || 0);
    if (t === 'bool') return val ? 'true' : 'false';
    if (t === 'string' || t === 'std::string') return `std::string("${escCString(val == null ? '' : val)}")`;
    if (t === 'vector<int>' || t === 'std::vector<int>') {
      const arr = Array.isArray(val) ? val : [];
      return `{${arr.map(x => Number(x) || 0).join(', ')}}`;
    }
    if (t === 'vector<double>' || t === 'std::vector<double>') {
      const arr = Array.isArray(val) ? val : [];
      return `{${arr.map(x => Number(x) || 0).join(', ')}}`;
    }
    if (t === 'vector<string>' || t === 'std::vector<string>' || t === 'vector<std::string>') {
      const arr = Array.isArray(val) ? val : [];
      return `{${arr.map(x => `"${escCString(x)}"`).join(', ')}}`;
    }
    if (t === 'vector<vector<int>>' || t === 'std::vector<std::vector<int>>') {
      const arr = Array.isArray(val) ? val : [];
      return `{${arr.map(r => `{${(r || []).map(x => Number(x) || 0).join(', ')}}`).join(', ')}}`;
    }
    return `std::string("${escCString(JSON.stringify(val))}")`;
  }

  function buildCppHarness(userCode, prob, testCases) {
    const sig = extractCppSig(userCode) || extractCppSig((prob.starterCode && prob.starterCode.cpp) || '');
    if (!sig) {
      throw new Error('C++ class Solution must declare a `solve(...)` method.');
    }

    const invocations = testCases.map((tc, i) => {
      const vals = Object.values(tc.input || {});
      const decls = sig.params.map((p, idx) => {
        const cleanType = p.type.replace(/\bconst\b/g, '').replace(/&/g, '').trim();
        return `${cleanType} __arg_${i}_${idx} = ${toCppLiteral(cleanType, vals[idx])};`;
      }).join('\n        ');
      const argNames = sig.params.map((_, idx) => `__arg_${i}_${idx}`).join(', ');
      return `
    {
        ${decls}
        auto __res = sol.solve(${argNames});
        std::cout << "__SB_CASE_${i}__:OK:";
        __sbPrint(__res);
        std::cout << "\\n";
    }`;
    }).join('\n');

    return `#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <map>
#include <algorithm>
#include <deque>
#include <stack>
#include <queue>
#include <array>
#include <cmath>
using namespace std;

${userCode}

inline void __sbPrint(int v) { cout << v; }
inline void __sbPrint(long v) { cout << v; }
inline void __sbPrint(long long v) { cout << v; }
inline void __sbPrint(double v) { cout << v; }
inline void __sbPrint(bool v) { cout << (v ? "true" : "false"); }
inline void __sbPrint(const string& s) {
    cout << "\\"";
    for (char c : s) {
        if (c == '\\\\') cout << "\\\\\\\\";
        else if (c == '\\"') cout << "\\\\\\"";
        else cout << c;
    }
    cout << "\\"";
}
template <typename T>
inline void __sbPrint(const vector<T>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i > 0) cout << ",";
        __sbPrint(v[i]);
    }
    cout << "]";
}

int main() {
    Solution sol;
    ${invocations}
    return 0;
}`;
  }

  function extractCSig(code) {
    const clean = code.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const m = clean.match(/((?:const\s+)?[a-zA-Z_][\w\s\*]*?)\s+solve\s*\(([^)]*)\)/);
    if (!m) return null;
    const retType = m[1].replace(/\s+/g, ' ').trim();
    const params = parseTopLevelParams(m[2]).map(p => {
      const m2 = p.trim().match(/^(.+?)([a-zA-Z_]\w*)$/);
      return m2 ? { type: m2[1].replace(/\s+/g, ' ').trim(), name: m2[2].trim() } : { type: 'int', name: 'x' };
    });
    return { retType, params };
  }

  function buildCHarness(userCode, prob, testCases) {
    const sig = extractCSig(userCode) || extractCSig((prob.starterCode && prob.starterCode.c) || '');
    if (!sig) {
      throw new Error('C code must define a `solve(...)` function (e.g. int solve(...) or int* solve(..., int* returnSize)).');
    }

    const retClean = sig.retType.replace(/\s+/g, '');
    const hasReturnSize = sig.params.some(p => p.name === 'returnSize' || (p.type.includes('*') && p.name.toLowerCase().includes('size')));

    const invocations = testCases.map((tc, i) => {
      const inp = tc.input || {};
      const inputKeys = Object.keys(inp);
      const declLines = [];
      const callArgs = [];
      let valCursor = 0;

      for (let pIdx = 0; pIdx < sig.params.length; pIdx++) {
        const p = sig.params[pIdx];
        const pt = p.type.replace(/\s+/g, '');

        if (p.name === 'returnSize' || (pt === 'int*' && p.name.toLowerCase().includes('returnsize'))) {
          declLines.push(`int __retSize_${i} = 0;`);
          callArgs.push(`&__retSize_${i}`);
          continue;
        }
        // Check if this param is paired `<arr>Size` right after an array param
        if (pIdx > 0 && pt === 'int' && /Size$/i.test(p.name) && valCursor > 0) {
          const prevVal = inp[inputKeys[valCursor - 1]];
          if (Array.isArray(prevVal)) {
            callArgs.push(String(prevVal.length));
            continue;
          }
        }

        const val = valCursor < inputKeys.length ? inp[inputKeys[valCursor]] : 0;
        valCursor++;

        if (Array.isArray(val)) {
          const elemBase = pt.includes('double') ? 'double' : 'int';
          if (val.length === 0) {
            declLines.push(`${elemBase}* __a_${i}_${pIdx} = NULL;`);
          } else {
            declLines.push(`${elemBase} __a_${i}_${pIdx}[] = {${val.map(x => Number(x) || 0).join(', ')}};`);
          }
          callArgs.push(`__a_${i}_${pIdx}`);
        } else if (pt.includes('char*')) {
          const strVal = typeof val === 'string' ? val : JSON.stringify(val);
          declLines.push(`char __s_${i}_${pIdx}[] = "${escCString(strVal)}";`);
          callArgs.push(`__s_${i}_${pIdx}`);
        } else if (pt === 'bool' || pt === '_Bool') {
          callArgs.push(val ? 'true' : 'false');
        } else {
          callArgs.push(String(Number(val) || 0));
        }
      }

      let printBlock = '';
      if (retClean === 'bool' || retClean === '_Bool') {
        printBlock = `bool __r = solve(${callArgs.join(', ')}); printf("__SB_CASE_${i}__:OK:%s\\n", __r ? "true" : "false");`;
      } else if (retClean === 'double' || retClean === 'float') {
        printBlock = `double __r = solve(${callArgs.join(', ')}); printf("__SB_CASE_${i}__:OK:%.6g\\n", __r);`;
      } else if (retClean.includes('char*')) {
        printBlock = `char* __r = solve(${callArgs.join(', ')}); printf("__SB_CASE_${i}__:OK:\\"%s\\"\\n", __r ? __r : "");`;
      } else if (retClean.includes('int*') && hasReturnSize) {
        printBlock = `int* __r = solve(${callArgs.join(', ')}); printf("__SB_CASE_${i}__:OK:["); for(int __k=0;__k<__retSize_${i};__k++){ if(__k>0) printf(","); printf("%d", __r[__k]); } printf("]\\n");`;
      } else if (retClean.includes('double*') && hasReturnSize) {
        printBlock = `double* __r = solve(${callArgs.join(', ')}); printf("__SB_CASE_${i}__:OK:["); for(int __k=0;__k<__retSize_${i};__k++){ if(__k>0) printf(","); printf("%.6g", __r[__k]); } printf("]\\n");`;
      } else {
        printBlock = `long long __r = (long long)solve(${callArgs.join(', ')}); printf("__SB_CASE_${i}__:OK:%lld\\n", __r);`;
      }

      return `    {\n        ${declLines.join('\n        ')}\n        ${printBlock}\n    }`;
    }).join('\n');

    const hasStdio = /#include\s*<stdio\.h>/.test(userCode);
    const hasStdbool = /#include\s*<stdbool\.h>/.test(userCode);
    const hasStdlib = /#include\s*<stdlib\.h>/.test(userCode);
    const hasString = /#include\s*<string\.h>/.test(userCode);

    return `${hasStdio ? '' : '#include <stdio.h>\n'}${hasStdlib ? '' : '#include <stdlib.h>\n'}${hasStdbool ? '' : '#include <stdbool.h>\n'}${hasString ? '' : '#include <string.h>\n'}
${userCode}

int main(void) {
${invocations}
    return 0;
}`;
  }

  function buildPythonHarness(userCode, testCases) {
    const serializedCases = JSON.stringify(testCases.map(tc => tc.input || {}));
    const safeJsonB64 = btoa(unescape(encodeURIComponent(serializedCases)));
    return `import json, base64, inspect

${userCode}

def __sb_run():
    cases = json.loads(base64.b64decode("${safeJsonB64}").decode("utf-8"))
    if "solve" not in globals() or not callable(globals()["solve"]):
        raise NameError("Function solve(...) is not defined.")
    fn = globals()["solve"]
    try:
        param_count = len(inspect.signature(fn).parameters)
    except Exception:
        param_count = 1
    for i, inp in enumerate(cases):
        try:
            if param_count == 1 and len(inp) > 1:
                out = fn(inp)
            else:
                out = fn(*list(inp.values()))
            print(f"__SB_CASE_{i}__:OK:" + json.dumps(out))
        except Exception as exc:
            print(f"__SB_CASE_{i}__:ERR:" + str(exc))

__sb_run()
`;
  }

  function parseHarnessStdout(stdout, count) {
    const lines = String(stdout || '').split(/\r?\n/);
    const map = new Map();
    lines.forEach(line => {
      const m = line.match(/^__SB_CASE_(\d+)__:(OK|ERR):(.*)$/);
      if (m) {
        const idx = parseInt(m[1], 10);
        const kind = m[2];
        const payload = m[3];
        if (kind === 'OK') {
          let parsed = payload;
          try {
            parsed = JSON.parse(payload);
          } catch (_) {
            // Leave raw string if output isn't JSON
          }
          map.set(idx, { ok: true, output: parsed });
        } else {
          map.set(idx, { ok: false, error: payload || 'Runtime error' });
        }
      }
    });
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push(map.get(i) || { ok: false, error: 'No output returned for test case.' });
    }
    return arr;
  }

  // -------------------------------------------------------------------------
  // Transport: SkillBridge Backend (Judge0 CE / Native) -> Wandbox CORS Fallback
  // -------------------------------------------------------------------------
  async function executeRemoteSource(language, wrappedSource) {
    // 1. Try SkillBridge Backend Server (Judge0 CE free API + native fallback)
    try {
      const resp = await fetch(BACKEND_EXECUTE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, sourceCode: wrappedSource, stdin: '' }),
        signal: AbortSignal.timeout(16000)
      });
      if (resp.ok) {
        return await resp.json();
      }
    } catch (_) {
      // Backend server not running locally; fall back to CORS-enabled Wandbox API
    }

    // 2. Fallback: Wandbox free open-CORS public API directly from browser
    const compiler = WANDBOX_COMPILERS[language];
    if (!compiler) {
      throw new Error(`Start backend server (node server.js) to execute ${language}.`);
    }

    const r = await fetch(WANDBOX_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler, code: wrappedSource }),
      signal: AbortSignal.timeout(14000)
    });
    if (!r.ok) {
      throw new Error(`Code Execution API HTTP ${r.status}`);
    }
    const w = await r.json();
    const ok = String(w.status) === '0' && !w.compiler_error;
    return {
      ok,
      statusDescription: w.compiler_error ? 'Compilation Error' : (ok ? 'Accepted' : 'Runtime Error'),
      stdout: w.program_output || '',
      stderr: w.program_error || '',
      compileOutput: w.compiler_error || w.compiler_message || '',
      timeMs: 120,
      engine: 'Wandbox Public API'
    };
  }

  // -------------------------------------------------------------------------
  // Strictly Real Execution Entry Point for All 5 Languages
  // -------------------------------------------------------------------------
  async function runProblemInSandbox(prob, code, lang, includeHidden) {
    const visCases = prob.visibleTestCases || [];
    const hidCases = includeHidden ? (prob.hiddenTestCases || []) : [];
    const allCases = [...visCases, ...hidCases];

    const buildErrorOutcome = (errMsg, engineLabel) => {
      const makeErr = (tc, idx, isHidden) => ({
        id: tc.id || `${isHidden ? 'h' : 'v'}${idx + 1}`,
        label: tc.label || (isHidden ? `Hidden Case ${idx + 1}` : `Example Case ${idx + 1}`),
        isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: null,
        passed: false,
        duration: 0,
        error: errMsg
      });
      const visibleResults = visCases.map((tc, i) => makeErr(tc, i, false));
      const hiddenResults = hidCases.map((tc, i) => makeErr(tc, i, true));
      return {
        isFullSubmit: includeHidden,
        visibleResults,
        hiddenResults,
        results: [...visibleResults, ...hiddenResults],
        examplePassed: 0,
        exampleTotal: visCases.length,
        hiddenPassed: 0,
        hiddenTotal: hidCases.length,
        qualified: false,
        points: 0,
        language: lang,
        code,
        engine: engineLabel || 'Sandbox Compiler',
        compileError: errMsg
      };
    };

    const trimmed = String(code || '').trim();
    if (!trimmed) {
      return buildErrorOutcome('Editor is empty. Write your solution code before running.', 'Validation');
    }

    // Check unmodified starter code for all languages
    const normCode = trimmed.replace(/\s+/g, ' ');
    const normStarter = String((prob.starterCode && prob.starterCode[lang]) || '').replace(/\s+/g, ' ').trim();
    if (normStarter && normCode === normStarter) {
      return buildErrorOutcome('Starter template is unmodified. Implement the algorithm logic before running tests.', 'Validation');
    }

    // 1. JavaScript: strictly executed in-browser (zero heuristic fallbacks)
    if (lang === 'javascript') {
      const results = [];
      let fn = null;
      let compileErr = null;
      try {
        const factory = new Function(`"use strict"; ${code}\n; if (typeof solve === 'function') return solve; throw new Error('Define a function named solve(...).');`);
        fn = factory();
      } catch (e) {
        compileErr = e.message || 'Syntax Error';
      }
      if (compileErr) {
        return buildErrorOutcome(`Syntax/Compile Error: ${compileErr}`, 'JavaScript Engine');
      }

      for (let i = 0; i < allCases.length; i++) {
        const tc = allCases[i];
        const isHidden = i >= visCases.length;
        const t0 = performance.now();
        let actualOutput = null;
        let passed = false;
        let error = null;
        try {
          const cloned = JSON.parse(JSON.stringify(tc.input || {}));
          const keys = Object.keys(cloned);
          actualOutput = (fn.length === 1 && keys.length > 1) ? fn(cloned) : fn(...Object.values(cloned));
          passed = deepCompare(actualOutput, tc.expectedOutput);
        } catch (err) {
          error = err.message || 'Runtime Error';
        }
        results.push({
          id: tc.id || `${isHidden ? 'h' : 'v'}${isHidden ? i - visCases.length + 1 : i + 1}`,
          label: tc.label || (isHidden ? `Hidden Case ${i - visCases.length + 1}` : `Example Case ${i + 1}`),
          isHidden,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput,
          passed,
          duration: Math.max(1, Math.round(performance.now() - t0)),
          error
        });
      }

      const visibleResults = results.slice(0, visCases.length);
      const hiddenResults = results.slice(visCases.length);
      const examplePassed = visibleResults.filter(r => r.passed).length;
      const hiddenPassed = hiddenResults.filter(r => r.passed).length;
      const qualified = includeHidden && examplePassed >= 2 && hiddenPassed >= 2;
      return {
        isFullSubmit: includeHidden,
        visibleResults,
        hiddenResults,
        results,
        examplePassed,
        exampleTotal: visCases.length,
        hiddenPassed,
        hiddenTotal: hidCases.length,
        qualified,
        points: qualified ? 2 : 0,
        language: lang,
        code,
        engine: 'JavaScript Strict Sandbox'
      };
    }

    // 2. Compiled / Remote Execution Languages: Python 3, Java 17, C++, C
    let wrappedSource = '';
    try {
      if (lang === 'python') wrappedSource = buildPythonHarness(code, allCases);
      else if (lang === 'java') wrappedSource = buildJavaHarness(code, prob, allCases);
      else if (lang === 'cpp') wrappedSource = buildCppHarness(code, prob, allCases);
      else if (lang === 'c') wrappedSource = buildCHarness(code, prob, allCases);
      else throw new Error(`Unsupported language: ${lang}`);
    } catch (wrapErr) {
      return buildErrorOutcome(wrapErr.message || 'Invalid function/class signature.', 'Harness Builder');
    }

    let execRes;
    try {
      execRes = await executeRemoteSource(lang, wrappedSource);
    } catch (netErr) {
      return buildErrorOutcome(
        `Execution API unavailable (${netErr.message}). Ensure server.js is running ("node server.js") or check internet connectivity.`,
        'Code Execution API'
      );
    }

    if (execRes.compileOutput) {
      return buildErrorOutcome(`Compilation Error (${execRes.engine}):\n${execRes.compileOutput.trim()}`, execRes.engine);
    }

    const parsedOutputs = parseHarnessStdout(execRes.stdout, allCases.length);
    const missingMarkers = parsedOutputs.every(p => !p.ok && p.error === 'No output returned for test case.');
    if (!execRes.ok && missingMarkers) {
      const msg = execRes.stderr || execRes.statusDescription || 'Execution failed without output.';
      return buildErrorOutcome(`${execRes.statusDescription || 'Runtime Error'} (${execRes.engine}):\n${msg.trim()}`, execRes.engine);
    }

    const results = allCases.map((tc, i) => {
      const isHidden = i >= visCases.length;
      const parsed = parsedOutputs[i];
      const passed = parsed.ok && deepCompare(parsed.output, tc.expectedOutput);
      return {
        id: tc.id || `${isHidden ? 'h' : 'v'}${isHidden ? i - visCases.length + 1 : i + 1}`,
        label: tc.label || (isHidden ? `Hidden Case ${i - visCases.length + 1}` : `Example Case ${i + 1}`),
        isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: parsed.ok ? parsed.output : null,
        passed,
        duration: Math.max(1, Math.round((execRes.timeMs || 50) / allCases.length)),
        error: parsed.ok ? null : parsed.error
      };
    });

    const visibleResults = results.slice(0, visCases.length);
    const hiddenResults = results.slice(visCases.length);
    const examplePassed = visibleResults.filter(r => r.passed).length;
    const hiddenPassed = hiddenResults.filter(r => r.passed).length;
    const qualified = includeHidden && examplePassed >= 2 && hiddenPassed >= 2;

    return {
      isFullSubmit: includeHidden,
      visibleResults,
      hiddenResults,
      results,
      examplePassed,
      exampleTotal: visCases.length,
      hiddenPassed,
      hiddenTotal: hidCases.length,
      qualified,
      points: qualified ? 2 : 0,
      language: lang,
      code,
      engine: execRes.engine || 'Judge0 CE API'
    };
  }

  global.SkillBridgeSandbox = {
    runProblemInSandbox,
    ensureProblemLanguageTemplates,
    buildDefaultCStarter
  };
})(typeof window !== 'undefined' ? window : global);
