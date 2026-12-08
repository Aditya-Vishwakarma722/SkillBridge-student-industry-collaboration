package com.skillbridge.backend.opportunity.dto.response;

public record SkillGapItemDto(
        String skill,
        int currentScore,
        int requiredScore,
        int gap
) {
}
