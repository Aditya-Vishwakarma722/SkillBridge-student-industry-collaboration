package com.skillbridge.backend.company.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record UpdateAtsSettingsRequest(
        Boolean webhookActive,
        String webhookUrl,
        String atsProvider,
        @Min(1) @Max(20) Integer autoShortlistScore,
        Boolean requireResumeUnlock
) {
}
