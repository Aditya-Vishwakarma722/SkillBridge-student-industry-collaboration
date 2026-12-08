package com.skillbridge.backend.application.dto.response;

import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse.McqItemView;

import java.time.Instant;
import java.util.List;

public record ScreeningStartResponse(
        String screeningSessionId,
        String applicationId,
        String domainName,
        Instant startedAt,
        Instant expiresAt,
        int durationMinutes,
        int passingThreshold,
        int maxWarnings,
        List<McqItemView> questions
) {
}
