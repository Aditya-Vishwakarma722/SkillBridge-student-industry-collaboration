package com.skillbridge.backend.application.dto.response;

import java.time.Instant;

public record OfferLetterResponse(
        String id,
        String applicationId,
        String credentialCode,
        String studentId,
        String studentName,
        String companyId,
        String companyName,
        String opportunityTitle,
        String compensationPackage,
        Instant issuedAt,
        String status
) {
}
