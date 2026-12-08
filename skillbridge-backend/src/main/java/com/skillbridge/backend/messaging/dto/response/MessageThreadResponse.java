package com.skillbridge.backend.messaging.dto.response;

import java.time.Instant;
import java.util.List;

public record MessageThreadResponse(
        String id,
        String companyId,
        String companyName,
        String studentId,
        String studentName,
        String college,
        String opportunityTitle,
        String status,
        Instant updatedAt,
        List<ChatMessageItem> messages
) {
    public record ChatMessageItem(
            String id,
            String senderRole,
            String body,
            Instant sentAt
    ) {
    }
}
