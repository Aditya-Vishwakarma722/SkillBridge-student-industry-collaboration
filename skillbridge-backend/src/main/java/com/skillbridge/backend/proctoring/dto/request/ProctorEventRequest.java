package com.skillbridge.backend.proctoring.dto.request;

import jakarta.validation.constraints.NotBlank;

public record ProctorEventRequest(
        String sessionId,
        @NotBlank String eventType,
        String domain,
        String details
) {
}
