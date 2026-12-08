package com.skillbridge.backend.sandbox.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CodeExecuteRequest(
        @NotBlank String language,
        @NotBlank String sourceCode,
        String stdin
) {
}
