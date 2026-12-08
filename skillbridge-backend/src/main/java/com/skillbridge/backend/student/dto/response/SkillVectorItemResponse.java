package com.skillbridge.backend.student.dto.response;

public record SkillVectorItemResponse(
        String skillName,
        int score,
        String tier
) {
}
