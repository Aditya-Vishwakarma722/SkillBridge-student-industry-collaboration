package com.skillbridge.backend.assessment.dto.request;

import jakarta.validation.constraints.NotBlank;

public record RunProblemCodeRequest(
        @NotBlank String problemId,
        @NotBlank String language,
        @NotBlank String sourceCode,
        boolean fullSubmit
) {
}
