package com.skillbridge.backend.common.util;

import java.util.Map;

/**
 * Normalizes skill/domain aliases consistently across Student skill vectors,
 * Opportunity thresholds, and Institute analytics.
 */
public final class SkillNameNormalizer {

    private SkillNameNormalizer() {
    }

    public static String normalize(String raw) {
        if (raw == null) return "";
        String trimmed = raw.trim();
        if ("Java".equalsIgnoreCase(trimmed) || "Java Development".equalsIgnoreCase(trimmed)) {
            return "Java Development";
        }
        if ("Python".equalsIgnoreCase(trimmed) || "Python Development".equalsIgnoreCase(trimmed)) {
            return "Python Development";
        }
        if ("DSA".equalsIgnoreCase(trimmed)) {
            return "DSA (Data Structures & Algorithms)";
        }
        return trimmed;
    }

    public static int resolveScore(Map<String, Integer> studentSkills, String requiredSkill) {
        if (studentSkills == null || requiredSkill == null) return 0;
        if (studentSkills.containsKey(requiredSkill)) {
            return studentSkills.get(requiredSkill);
        }
        String normalized = normalize(requiredSkill);
        if (studentSkills.containsKey(normalized)) {
            return studentSkills.get(normalized);
        }
        String stripped = normalized.replace(" Development", "");
        if (studentSkills.containsKey(stripped)) {
            return studentSkills.get(stripped);
        }
        for (Map.Entry<String, Integer> e : studentSkills.entrySet()) {
            if (normalize(e.getKey()).equalsIgnoreCase(normalized)) {
                return e.getValue() != null ? e.getValue() : 0;
            }
        }
        return 0;
    }

    public static String tierForScore(int score) {
        if (score >= 700) return "Tier 1";
        if (score >= 600) return "Tier 2";
        return "Tier 3";
    }
}
