package com.skillbridge.backend.proctoring.dto.response;

import java.time.Instant;
import java.util.List;

public record ViolationStatusResponse(
        int violations,
        int threshold,
        boolean isBanned,
        boolean isDemo,
        String banStatus,
        int sessionWarnings,
        int maxSessionWarnings,
        boolean sessionTerminated,
        List<ViolationLogItem> logs
) {
    public record ViolationLogItem(
            String id,
            String sessionId,
            String domain,
            String reason,
            int countAtEvent,
            Instant occurredAt
    ) {
    }
}
