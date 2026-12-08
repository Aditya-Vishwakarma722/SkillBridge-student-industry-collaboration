package com.skillbridge.backend.student.dto.response;

import java.util.List;
import java.util.Map;

public record StudentProfileResponse(
        String id,
        String userId,
        String name,
        String email,
        String college,
        String department,
        String rollNumber,
        String academicYear,
        String cgpa,
        String phone,
        String bio,
        String resumeFileName,
        String githubUrl,
        String githubRepoUrl,
        String leetcodeUrl,
        String hackerrankUrl,
        String linkedinUrl,
        int violationsCount,
        boolean isBanned,
        String banStatus,
        boolean isDemo,
        String avatarUrl,
        Map<String, Integer> skills,
        List<SkillVectorItemResponse> skillMatrix,
        List<CertificateResponse> certificates,
        List<TrainingModuleResponse> assignedTrainings
) {
}
