package com.skillbridge.backend.assessment.dto.request;

import java.util.Map;

public record SubmitAssessmentRequest(
        Map<String, Integer> mcqAnswers,
        Map<String, Map<String, String>> codingCodeMap,
        Map<String, Integer> dwellTimes,
        boolean timedOut
) {
}
