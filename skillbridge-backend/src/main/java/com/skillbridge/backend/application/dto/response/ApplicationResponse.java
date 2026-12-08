package com.skillbridge.backend.application.dto.response;

import java.util.Map;

public record ApplicationResponse(
        String id,
        String studentId,
        String studentName,
        String college,
        String department,
        String opportunityId,
        String opportunityTitle,
        String companyId,
        String companyName,
        String appliedDate,
        int matchScore,
        String status,
        Integer screeningScore,
        int screeningTotal,
        boolean screeningInvited,
        String screeningInvitedAt,
        boolean resumeUnlocked,
        Map<String, Integer> skillScoresAtApply
) {
}
