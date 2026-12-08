package com.skillbridge.backend.student.dto.response;

public record CertificateResponse(
        String id,
        String studentId,
        String name,
        String issuer,
        String issueDate,
        String credentialId,
        String verificationUrl,
        String fileName,
        boolean hasAttachment
) {
}
