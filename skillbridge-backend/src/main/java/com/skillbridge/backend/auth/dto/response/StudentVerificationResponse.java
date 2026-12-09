package com.skillbridge.backend.auth.dto.response;

import java.time.Instant;

public record StudentVerificationResponse(
        String id,
        String fullName,
        String rollNumber,
        String email,
        String branch,
        String collegeName,
        String collegeEmail,
        String institutionId,
        String status,
        String verificationCode,
        boolean emailDispatched,
        String emailPreview,
        Instant createdAt,
        Instant reviewedAt
) {
}
