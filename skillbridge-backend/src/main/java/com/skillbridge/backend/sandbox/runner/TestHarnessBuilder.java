package com.skillbridge.backend.sandbox.runner;

import com.skillbridge.backend.common.exception.BusinessRuleException;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class TestHarnessBuilder {

    private static final Pattern CASE_LINE_PATTERN = Pattern.compile("^__SB_CASE_(\\d+)__:(OK|ERR):(.*)$");

    private final ObjectMapper objectMapper;

    public TestHarnessBuilder(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public String buildHarness(String language, String userCode, String starterCode, List<Map<String, Object>> testInputs) {
        String lang = language == null ? "" : language.trim().toLowerCase(Locale.ROOT);
        return switch (lang) {
            case "javascript" -> buildJsHarness(userCode, testInputs);
            case "python" -> buildPythonHarness(userCode, testInputs);
            case "java" -> buildJavaHarness(userCode, starterCode, testInputs);
            case "cpp" -> buildCppHarness(userCode, starterCode, testInputs);
            case "c" -> buildCHarness(userCode, starterCode, testInputs);
            default -> throw new BusinessRuleException("Unsupported sandbox language: " + language);
        };
    }

    public List<HarnessCaseOutput> parseStdout(String stdout, int caseCount) {
        Map<Integer, HarnessCaseOutput> parsed = new LinkedHashMap<>();
        if (stdout != null) {
            for (String line : stdout.split("\\r?\\n")) {
                Matcher m = CASE_LINE_PATTERN.matcher(line);
                if (m.matches()) {
                    int idx = Integer.parseInt(m.group(1));
                    boolean ok = "OK".equals(m.group(2));
                    String payload = m.group(3);
                    if (ok) {
                        Object val = parseJsonOrRaw(payload);
                        parsed.put(idx, new HarnessCaseOutput(true, val, null));
                    } else {
                        parsed.put(idx, new HarnessCaseOutput(false, null, payload.isBlank() ? "Runtime error" : payload));
                    }
                }
            }
        }
        List<HarnessCaseOutput> out = new ArrayList<>(caseCount);
        for (int i = 0; i < caseCount; i++) {
            out.add(parsed.getOrDefault(i, new HarnessCaseOutput(false, null, "No output returned for test case.")));
        }
        return out;
    }

    @SuppressWarnings("unchecked")
    public boolean deepEquals(Object a, Object b) {
        if (a == b) return true;
        if (a == null || b == null) return false;
        if (a instanceof Number na && b instanceof Number nb) {
            return Math.abs(na.doubleValue() - nb.doubleValue()) < 1e-4;
        }
        if (a instanceof List<?> la && b instanceof List<?> lb) {
            if (la.size() != lb.size()) return false;
            for (int i = 0; i < la.size(); i++) {
                if (!deepEquals(la.get(i), lb.get(i))) return false;
            }
            return true;
        }
        if (a instanceof Map<?, ?> ma && b instanceof Map<?, ?> mb) {
            if (ma.size() != mb.size()) return false;
            for (Object k : ma.keySet()) {
                if (!mb.containsKey(k) || !deepEquals(ma.get(k), mb.get(k))) return false;
            }
            return true;
        }
        return a.equals(b);
    }

    public Object parseJsonOrRaw(String raw) {
        if (raw == null) return null;
        try {
            return objectMapper.readValue(raw, Object.class);
        } catch (Exception ex) {
            return raw;
        }
    }

    public Map<String, Object> parseJsonMap(String json) {
        if (json == null || json.isBlank()) return Map.of();
        return objectMapper.readValue(json, new TypeReference<>() {
        });
    }

    private String buildJsHarness(String userCode, List<Map<String, Object>> testInputs) {
        String b64 = Base64.getEncoder().encodeToString(objectMapper.writeValueAsString(testInputs).getBytes(StandardCharsets.UTF_8));
        return userCode + "\n\n" +
                "(function __sb_run() {\n" +
                "  const cases = JSON.parse(Buffer.from(\"" + b64 + "\", \"base64\").toString(\"utf8\"));\n" +
                "  if (typeof solve !== 'function') { throw new Error('Define a function named solve(...).'); }\n" +
                "  cases.forEach((inp, i) => {\n" +
                "    try {\n" +
                "      const vals = Object.values(inp || {});\n" +
                "      const out = (solve.length === 1 && vals.length > 1) ? solve(inp) : solve(...vals);\n" +
                "      console.log(`__SB_CASE_${i}__:OK:` + JSON.stringify(out));\n" +
                "    } catch (e) {\n" +
                "      console.log(`__SB_CASE_${i}__:ERR:` + (e && e.message ? e.message : String(e)));\n" +
                "    }\n" +
                "  });\n" +
                "})();\n";
    }

    private String buildPythonHarness(String userCode, List<Map<String, Object>> testInputs) {
        String b64 = Base64.getEncoder().encodeToString(objectMapper.writeValueAsString(testInputs).getBytes(StandardCharsets.UTF_8));
        return "import json, base64, inspect\n\n" + userCode + "\n\n" +
                "def __sb_run():\n" +
                "    cases = json.loads(base64.b64decode(\"" + b64 + "\").decode(\"utf-8\"))\n" +
                "    if \"solve\" not in globals() or not callable(globals()[\"solve\"]):\n" +
                "        raise NameError(\"Function solve(...) is not defined.\")\n" +
                "    fn = globals()[\"solve\"]\n" +
                "    try:\n" +
                "        param_count = len(inspect.signature(fn).parameters)\n" +
                "    except Exception:\n" +
                "        param_count = 1\n" +
                "    for i, inp in enumerate(cases):\n" +
                "        try:\n" +
                "            if param_count == 1 and len(inp) > 1:\n" +
                "                out = fn(inp)\n" +
                "            else:\n" +
                "                out = fn(*list(inp.values()))\n" +
                "            print(f\"__SB_CASE_{i}__:OK:\" + json.dumps(out))\n" +
                "        except Exception as exc:\n" +
                "            print(f\"__SB_CASE_{i}__:ERR:\" + str(exc))\n\n" +
                "__sb_run()\n";
    }

    private String buildJavaHarness(String userCode, String starterCode, List<Map<String, Object>> testInputs) {
        MethodSig sig = extractJavaSig(userCode);
        if (sig == null && starterCode != null) sig = extractJavaSig(starterCode);
        if (sig == null) {
            throw new BusinessRuleException("Java class Solution must declare a public solve(...) method.");
        }

        String sanitized = userCode
                .replaceAll("\\bpublic\\s+class\\s+Solution\\b", "class Solution")
                .replaceAll("(?m)^\\s*import\\s+[^;]+;\\s*", "");

        StringBuilder invocations = new StringBuilder();
        for (int i = 0; i < testInputs.size(); i++) {
            List<Object> vals = new ArrayList<>(testInputs.get(i).values());
            List<String> args = new ArrayList<>();
            for (int pIdx = 0; pIdx < sig.params.size(); pIdx++) {
                Object v = pIdx < vals.size() ? vals.get(pIdx) : null;
                args.add(toJavaLiteral(sig.params.get(pIdx).type, v));
            }
            invocations.append("        try {\n")
                    .append("            ").append(sig.retType).append(" res = sol.solve(").append(String.join(", ", args)).append(");\n")
                    .append("            System.out.println(\"__SB_CASE_").append(i).append("__:OK:\" + __sbSer(res));\n")
                    .append("        } catch (Throwable t) {\n")
                    .append("            System.out.println(\"__SB_CASE_").append(i).append("__:ERR:\" + String.valueOf(t.getMessage()));\n")
                    .append("        }\n");
        }

        return """
                import java.util.*;
                %s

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
                %s
                    }
                }
                """.formatted(sanitized, invocations.toString());
    }

    private String buildCppHarness(String userCode, String starterCode, List<Map<String, Object>> testInputs) {
        MethodSig sig = extractCppSig(userCode);
        if (sig == null && starterCode != null) sig = extractCppSig(starterCode);
        if (sig == null) {
            throw new BusinessRuleException("C++ class Solution must declare a solve(...) method.");
        }

        StringBuilder invocations = new StringBuilder();
        for (int i = 0; i < testInputs.size(); i++) {
            List<Object> vals = new ArrayList<>(testInputs.get(i).values());
            StringBuilder decls = new StringBuilder();
            List<String> argNames = new ArrayList<>();
            for (int pIdx = 0; pIdx < sig.params.size(); pIdx++) {
                String cleanType = sig.params.get(pIdx).type.replaceAll("\\bconst\\b", "").replace("&", "").trim();
                Object v = pIdx < vals.size() ? vals.get(pIdx) : null;
                String varName = "__arg_" + i + "_" + pIdx;
                decls.append("        ").append(cleanType).append(" ").append(varName)
                        .append(" = ").append(toCppLiteral(cleanType, v)).append(";\n");
                argNames.add(varName);
            }
            invocations.append("    {\n")
                    .append(decls)
                    .append("        auto __res = sol.solve(").append(String.join(", ", argNames)).append(");\n")
                    .append("        std::cout << \"__SB_CASE_").append(i).append("__:OK:\";\n")
                    .append("        __sbPrint(__res);\n")
                    .append("        std::cout << \"\\n\";\n")
                    .append("    }\n");
        }

        return """
                #include <iostream>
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

                %s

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
                %s
                    return 0;
                }
                """.formatted(userCode, invocations.toString());
    }

    private String buildCHarness(String userCode, String starterCode, List<Map<String, Object>> testInputs) {
        MethodSig sig = extractCSig(userCode);
        if (sig == null && starterCode != null) sig = extractCSig(starterCode);
        if (sig == null) {
            throw new BusinessRuleException("C code must define a solve(...) function.");
        }

        String retClean = sig.retType.replaceAll("\\s+", "");
        boolean hasReturnSize = sig.params.stream()
                .anyMatch(p -> "returnSize".equals(p.name) || (p.type.contains("*") && p.name.toLowerCase(Locale.ROOT).contains("size")));

        StringBuilder invocations = new StringBuilder();
        for (int i = 0; i < testInputs.size(); i++) {
            Map<String, Object> inp = testInputs.get(i);
            List<String> keys = new ArrayList<>(inp.keySet());
            List<String> declLines = new ArrayList<>();
            List<String> callArgs = new ArrayList<>();
            int valCursor = 0;

            for (int pIdx = 0; pIdx < sig.params.size(); pIdx++) {
                Param p = sig.params.get(pIdx);
                String pt = p.type.replaceAll("\\s+", "");
                if ("returnSize".equals(p.name) || ("int*".equals(pt) && p.name.toLowerCase(Locale.ROOT).contains("returnsize"))) {
                    declLines.add("int __retSize_" + i + " = 0;");
                    callArgs.add("&__retSize_" + i);
                    continue;
                }
                if (pIdx > 0 && "int".equals(pt) && p.name.toLowerCase(Locale.ROOT).endsWith("size") && valCursor > 0) {
                    Object prevVal = inp.get(keys.get(valCursor - 1));
                    if (prevVal instanceof List<?> list) {
                        callArgs.add(String.valueOf(list.size()));
                        continue;
                    }
                }
                Object val = valCursor < keys.size() ? inp.get(keys.get(valCursor)) : 0;
                valCursor++;
                if (val instanceof List<?> list) {
                    String elemBase = pt.contains("double") ? "double" : "int";
                    if (list.isEmpty()) {
                        declLines.add(elemBase + "* __a_" + i + "_" + pIdx + " = NULL;");
                    } else {
                        List<String> items = list.stream().map(x -> String.valueOf(asNumber(x))).toList();
                        declLines.add(elemBase + " __a_" + i + "_" + pIdx + "[] = {" + String.join(", ", items) + "};");
                    }
                    callArgs.add("__a_" + i + "_" + pIdx);
                } else if (pt.contains("char*")) {
                    String sVal = val instanceof String s ? s : objectMapper.writeValueAsString(val);
                    declLines.add("char __s_" + i + "_" + pIdx + "[] = \"" + escCString(sVal) + "\";");
                    callArgs.add("__s_" + i + "_" + pIdx);
                } else if ("bool".equals(pt) || "_Bool".equals(pt)) {
                    callArgs.add(Boolean.TRUE.equals(val) ? "true" : "false");
                } else {
                    callArgs.add(String.valueOf(asLong(val)));
                }
            }

            String argsStr = String.join(", ", callArgs);
            String printBlock;
            if ("bool".equals(retClean) || "_Bool".equals(retClean)) {
                printBlock = "bool __r = solve(" + argsStr + "); printf(\"__SB_CASE_" + i + "__:OK:%s\\n\", __r ? \"true\" : \"false\");";
            } else if ("double".equals(retClean) || "float".equals(retClean)) {
                printBlock = "double __r = solve(" + argsStr + "); printf(\"__SB_CASE_" + i + "__:OK:%.6g\\n\", __r);";
            } else if (retClean.contains("char*")) {
                printBlock = "char* __r = solve(" + argsStr + "); printf(\"__SB_CASE_" + i + "__:OK:\\\"%s\\\"\\n\", __r ? __r : \"\");";
            } else if (retClean.contains("int*") && hasReturnSize) {
                printBlock = "int* __r = solve(" + argsStr + "); printf(\"__SB_CASE_" + i + "__:OK:[\"); for(int __k=0;__k<__retSize_" + i + ";__k++){ if(__k>0) printf(\",\"); printf(\"%d\", __r[__k]); } printf(\"]\\n\");";
            } else {
                printBlock = "long long __r = (long long)solve(" + argsStr + "); printf(\"__SB_CASE_" + i + "__:OK:%lld\\n\", __r);";
            }

            invocations.append("    {\n");
            for (String dl : declLines) invocations.append("        ").append(dl).append("\n");
            invocations.append("        ").append(printBlock).append("\n    }\n");
        }

        String headers = (userCode.contains("<stdio.h>") ? "" : "#include <stdio.h>\n")
                + (userCode.contains("<stdlib.h>") ? "" : "#include <stdlib.h>\n")
                + (userCode.contains("<stdbool.h>") ? "" : "#include <stdbool.h>\n")
                + (userCode.contains("<string.h>") ? "" : "#include <string.h>\n");

        return headers + "\n" + userCode + "\n\nint main(void) {\n" + invocations + "    return 0;\n}\n";
    }

    private MethodSig extractJavaSig(String code) {
        String clean = stripComments(code);
        Matcher m = Pattern.compile("public\\s+(?:static\\s+)?([\\w<>\\[\\],\\s]+?)\\s+solve\\s*\\(([^)]*)\\)").matcher(clean);
        if (!m.find()) return null;
        String retType = m.group(1).trim();
        List<Param> params = parseTopLevelParams(m.group(2)).stream().map(p -> {
            int idx = p.lastIndexOf(' ');
            return idx > 0 ? new Param(p.substring(0, idx).trim(), p.substring(idx + 1).trim()) : new Param("int", p);
        }).toList();
        return new MethodSig(retType, params);
    }

    private MethodSig extractCppSig(String code) {
        String clean = stripComments(code);
        Matcher m = Pattern.compile("([\\w:<>\\*&,\\s]+?)\\s+solve\\s*\\(([^)]*)\\)").matcher(clean);
        if (!m.find()) return null;
        String retType = m.group(1).trim();
        List<Param> params = parseTopLevelParams(m.group(2)).stream().map(p -> {
            int idx = p.lastIndexOf(' ');
            String t = idx > 0 ? p.substring(0, idx).replace("&", "").trim() : "int";
            String n = idx > 0 ? p.substring(idx + 1).replaceAll("^[&*]+", "").trim() : p;
            return new Param(t, n);
        }).toList();
        return new MethodSig(retType, params);
    }

    private MethodSig extractCSig(String code) {
        String clean = stripComments(code);
        Matcher m = Pattern.compile("((?:const\\s+)?[a-zA-Z_][\\w\\s\\*]*?)\\s+solve\\s*\\(([^)]*)\\)").matcher(clean);
        if (!m.find()) return null;
        String retType = m.group(1).replaceAll("\\s+", " ").trim();
        List<Param> params = parseTopLevelParams(m.group(2)).stream().map(p -> {
            Matcher m2 = Pattern.compile("^(.+?)([a-zA-Z_]\\w*)$").matcher(p.trim());
            return m2.matches() ? new Param(m2.group(1).replaceAll("\\s+", " ").trim(), m2.group(2).trim()) : new Param("int", "x");
        }).toList();
        return new MethodSig(retType, params);
    }

    private List<String> parseTopLevelParams(String paramStr) {
        List<String> out = new ArrayList<>();
        int depth = 0;
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < paramStr.length(); i++) {
            char ch = paramStr.charAt(i);
            if (ch == '<' || ch == '[' || ch == '(') depth++;
            else if (ch == '>' || ch == ']' || ch == ')') depth--;
            if (ch == ',' && depth == 0) {
                if (!cur.toString().isBlank()) out.add(cur.toString().trim());
                cur.setLength(0);
            } else {
                cur.append(ch);
            }
        }
        if (!cur.toString().isBlank()) out.add(cur.toString().trim());
        return out;
    }

    private String toJavaLiteral(String typeStr, Object val) {
        String t = typeStr.replaceAll("\\s+", "");
        if ("int".equals(t)) return String.valueOf(asLong(val));
        if ("long".equals(t)) return asLong(val) + "L";
        if ("double".equals(t) || "float".equals(t)) return asNumber(val) + ("float".equals(t) ? "f" : "");
        if ("boolean".equals(t)) return Boolean.TRUE.equals(val) ? "true" : "false";
        if ("String".equals(t)) return "\"" + escCString(val == null ? "" : String.valueOf(val)) + "\"";
        if ("int[]".equals(t)) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            return "new int[]{" + String.join(", ", arr.stream().map(x -> String.valueOf(asLong(x))).toList()) + "}";
        }
        if ("double[]".equals(t)) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            return "new double[]{" + String.join(", ", arr.stream().map(x -> String.valueOf(asNumber(x))).toList()) + "}";
        }
        if ("String[]".equals(t)) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            return "new String[]{" + String.join(", ", arr.stream().map(x -> "\"" + escCString(String.valueOf(x)) + "\"").toList()) + "}";
        }
        if ("int[][]".equals(t)) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            List<String> rows = arr.stream().map(row -> {
                List<?> inner = row instanceof List<?> l ? l : List.of();
                return "new int[]{" + String.join(", ", inner.stream().map(x -> String.valueOf(asLong(x))).toList()) + "}";
            }).toList();
            return "new int[][]" + "{" + String.join(", ", rows) + "}";
        }
        return "\"" + escCString(objectMapper.writeValueAsString(val)) + "\"";
    }

    private String toCppLiteral(String typeStr, Object val) {
        String t = typeStr.replaceAll("\\bconst\\b", "").replace("&", "").replaceAll("\\s+", "");
        if ("int".equals(t) || "long".equals(t) || "longlong".equals(t)) return String.valueOf(asLong(val));
        if ("double".equals(t) || "float".equals(t)) return String.valueOf(asNumber(val));
        if ("bool".equals(t)) return Boolean.TRUE.equals(val) ? "true" : "false";
        if ("string".equals(t) || "std::string".equals(t)) {
            return "std::string(\"" + escCString(val == null ? "" : String.valueOf(val)) + "\")";
        }
        if (t.contains("vector<vector<int>>")) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            List<String> rows = arr.stream().map(row -> {
                List<?> inner = row instanceof List<?> l ? l : List.of();
                return "{" + String.join(", ", inner.stream().map(x -> String.valueOf(asLong(x))).toList()) + "}";
            }).toList();
            return "{" + String.join(", ", rows) + "}";
        }
        if (t.contains("vector<int>")) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            return "{" + String.join(", ", arr.stream().map(x -> String.valueOf(asLong(x))).toList()) + "}";
        }
        if (t.contains("vector<double>")) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            return "{" + String.join(", ", arr.stream().map(x -> String.valueOf(asNumber(x))).toList()) + "}";
        }
        if (t.contains("vector<string>") || t.contains("vector<std::string>")) {
            List<?> arr = val instanceof List<?> l ? l : List.of();
            return "{" + String.join(", ", arr.stream().map(x -> "\"" + escCString(String.valueOf(x)) + "\"").toList()) + "}";
        }
        return "std::string(\"" + escCString(objectMapper.writeValueAsString(val)) + "\")";
    }

    private long asLong(Object val) {
        return val instanceof Number n ? n.longValue() : 0L;
    }

    private double asNumber(Object val) {
        return val instanceof Number n ? n.doubleValue() : 0.0;
    }

    private String stripComments(String code) {
        if (code == null) return "";
        return code.replaceAll("//[^\\n]*", "").replaceAll("/\\*[\\s\\S]*?\\*/", "");
    }

    private String escCString(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
    }

    private record Param(String type, String name) {
    }

    private record MethodSig(String retType, List<Param> params) {
    }

    public record HarnessCaseOutput(boolean ok, Object output, String error) {
    }
}
