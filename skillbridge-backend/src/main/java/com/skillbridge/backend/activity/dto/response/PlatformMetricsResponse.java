package com.skillbridge.backend.activity.dto.response;

import java.util.List;
import java.util.Map;

public record PlatformMetricsResponse(
        int totalScore,
        String lastSynced,
        Map<String, Object> github,
        Map<String, Object> leetcode,
        Map<String, Object> hackerrank,
        List<CustomPlatformEntryDto> platforms
) {
}
