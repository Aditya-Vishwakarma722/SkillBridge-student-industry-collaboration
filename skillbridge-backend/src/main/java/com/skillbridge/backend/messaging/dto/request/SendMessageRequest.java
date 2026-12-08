package com.skillbridge.backend.messaging.dto.request;

import jakarta.validation.constraints.NotBlank;

public record SendMessageRequest(
        String candidateId,
        String companyId,
        String opportunityTitle,
        @NotBlank String text
) {
}
