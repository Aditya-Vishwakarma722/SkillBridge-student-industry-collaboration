package com.skillbridge.backend.application.dto.request;

import java.util.Map;

public record SubmitScreeningRequest(
        Map<String, Integer> answers,
        Map<String, Integer> dwellTimes
) {
}
