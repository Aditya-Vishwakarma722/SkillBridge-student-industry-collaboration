package com.skillbridge.backend.opportunity.service;

import com.skillbridge.backend.common.util.SkillNameNormalizer;
import com.skillbridge.backend.opportunity.dto.response.EligibilityResponse;
import com.skillbridge.backend.opportunity.dto.response.EligibilityResponse.LearningResourceDto;
import com.skillbridge.backend.opportunity.dto.response.SkillGapItemDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class EligibilityEngineService {

    public EligibilityResponse evaluate(Map<String, Integer> studentSkills, Map<String, Integer> requiredSkills) {
        if (requiredSkills == null || requiredSkills.isEmpty()) {
            return new EligibilityResponse(true, 100, 0, 0, List.of(), List.of());
        }

        int totalSkills = 0;
        int matchedSkills = 0;
        long totalRequiredScore = 0;
        long totalAttainedScore = 0;
        List<SkillGapItemDto> gaps = new ArrayList<>();
        List<LearningResourceDto> resources = new ArrayList<>();

        for (Map.Entry<String, Integer> entry : requiredSkills.entrySet()) {
            String skill = entry.getKey();
            int reqScore = entry.getValue() != null ? entry.getValue() : 0;
            totalSkills++;
            totalRequiredScore += reqScore;

            int studentScore = SkillNameNormalizer.resolveScore(studentSkills, skill);
            totalAttainedScore += Math.min(studentScore, reqScore);

            if (studentScore >= reqScore) {
                matchedSkills++;
            } else {
                int gap = reqScore - studentScore;
                gaps.add(new SkillGapItemDto(skill, studentScore, reqScore, gap));
                String normalized = SkillNameNormalizer.normalize(skill);
                resources.add(new LearningResourceDto(
                        skill,
                        normalized,
                        "Take the " + normalized + " assessment (+up to 20 pts per attempt) to close the " + gap + "-point gap."
                ));
            }
        }

        int matchPercentage = totalRequiredScore > 0
                ? (int) Math.round((totalAttainedScore * 100.0) / totalRequiredScore)
                : 100;
        boolean eligible = gaps.isEmpty();

        return new EligibilityResponse(eligible, matchPercentage, matchedSkills, totalSkills, gaps, resources);
    }
}
