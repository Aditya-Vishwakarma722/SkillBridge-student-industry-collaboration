package com.skillbridge.backend.partnership.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateConnectionRequest(
        @NotBlank String targetId,
        String partnershipType,
        String note
) {
}
