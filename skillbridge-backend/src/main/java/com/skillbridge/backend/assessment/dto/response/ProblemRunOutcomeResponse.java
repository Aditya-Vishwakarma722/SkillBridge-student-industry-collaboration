package com.skillbridge.backend.assessment.dto.response;

import java.util.List;
import java.util.Map;

public record ProblemRunOutcomeResponse(
        String problemId,
        boolean isFullSubmit,
        String engine,
        String compileError,
        List<CaseResult> visibleResults,
        int examplePassed,
        int exampleTotal,
        int hiddenPassed,
        int hiddenTotal,
        List<Boolean> hiddenPassFlags,
        boolean qualified,
        int points
) {
    public record CaseResult(
            String id,
            String label,
            Map<String, Object> input,
            Object expectedOutput,
            Object actualOutput,
            boolean passed,
            long durationMs,
            String error
    ) {
    }
}
