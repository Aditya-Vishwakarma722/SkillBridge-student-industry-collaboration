package com.skillbridge.backend.assessment.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record AssessmentSessionResponse(
        String sessionId,
        String domainId,
        String domainName,
        Instant startedAt,
        Instant expiresAt,
        int durationMinutes,
        int warningsCount,
        int maxWarnings,
        List<McqItemView> mcqs,
        List<CodingProblemView> codingProblems
) {
    public record McqItemView(
            String id,
            int index,
            String difficulty,
            String platform,
            String question,
            List<String> options
    ) {
    }

    public record CodingProblemView(
            String id,
            int index,
            String difficulty,
            String category,
            String platform,
            String title,
            String description,
            String inputFormat,
            String outputFormat,
            List<String> constraints,
            Map<String, String> starterCode,
            List<VisibleTestCaseView> visibleTestCases
    ) {
    }

    public record VisibleTestCaseView(
            String id,
            String label,
            Map<String, Object> input,
            Object expectedOutput,
            String explanation
    ) {
    }
}
