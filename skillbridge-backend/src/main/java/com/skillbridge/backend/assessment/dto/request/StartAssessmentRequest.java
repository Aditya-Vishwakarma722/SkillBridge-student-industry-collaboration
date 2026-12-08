package com.skillbridge.backend.assessment.dto.request;

import jakarta.validation.constraints.NotBlank;

public record StartAssessmentRequest(
        @NotBlank String domainName
) {
}
