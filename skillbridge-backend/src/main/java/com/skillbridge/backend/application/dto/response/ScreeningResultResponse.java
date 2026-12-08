package com.skillbridge.backend.application.dto.response;

public record ScreeningResultResponse(
        String screeningSessionId,
        String applicationId,
        int score,
        int total,
        int passingThreshold,
        boolean passed,
        boolean resumeUnlocked,
        String applicationStatus
) {
}
