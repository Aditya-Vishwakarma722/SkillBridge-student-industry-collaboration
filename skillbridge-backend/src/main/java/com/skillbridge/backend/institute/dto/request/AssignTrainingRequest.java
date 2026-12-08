package com.skillbridge.backend.institute.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AssignTrainingRequest(
        @NotBlank String topic,
        String note
) {
}
