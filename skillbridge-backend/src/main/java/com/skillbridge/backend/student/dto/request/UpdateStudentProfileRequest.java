package com.skillbridge.backend.student.dto.request;

public record UpdateStudentProfileRequest(
        String name,
        String college,
        String department,
        String academicYear,
        String cgpa,
        String phone,
        String bio,
        String githubUrl,
        String githubRepoUrl,
        String leetcodeUrl,
        String hackerrankUrl,
        String linkedinUrl
) {
}
