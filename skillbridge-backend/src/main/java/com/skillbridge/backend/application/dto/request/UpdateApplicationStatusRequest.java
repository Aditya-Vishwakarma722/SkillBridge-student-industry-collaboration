package com.skillbridge.backend.application.dto.request;

import jakarta.validation.constraints.NotBlank;

public record UpdateApplicationStatusRequest(
        @NotBlank String status
) {
}
