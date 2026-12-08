package com.skillbridge.backend.student.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateCertificateRequest(
        @NotBlank String name,
        @NotBlank String issuer,
        String issueDate,
        String credentialId,
        String verificationUrl,
        String fileName
) {
}
