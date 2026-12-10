package com.skillbridge.backend.company.dto.response;

import java.util.Map;

public record CompanyApplicantResponse(
        String applicationId,
        String studentId,
        String studentName,
        String college,
        String department,
        String academicYear,
        String cgpa,
        String opportunityId,
        String opportunityTitle,
        String appliedDate,
        int matchScore,
        String status,
        Integer screeningScore,
        int screeningTotal,
        boolean screeningInvited,
        String screeningInvitedAt,
        boolean resumeUnlocked,
        String resumeFileName,
        int violationsCount,
        boolean isBanned,
        int passThreshold,
        Map<String, Integer> requiredSkills,
        Map<String, Integer> candidateSkills,
        boolean partnerInstitute
) {
}
