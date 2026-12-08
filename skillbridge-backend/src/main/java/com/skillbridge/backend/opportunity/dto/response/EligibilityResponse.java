package com.skillbridge.backend.opportunity.dto.response;

import java.util.List;

public record EligibilityResponse(
        boolean eligible,
        int matchPercentage,
        int matchedSkills,
        int totalSkills,
        List<SkillGapItemDto> gaps,
        List<LearningResourceDto> learningResources
) {
    public record LearningResourceDto(
            String skill,
            String domainName,
            String recommendedAction
    ) {
    }
}
