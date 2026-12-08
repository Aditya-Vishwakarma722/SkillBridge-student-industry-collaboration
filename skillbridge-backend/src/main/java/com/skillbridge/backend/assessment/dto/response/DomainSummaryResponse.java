package com.skillbridge.backend.assessment.dto.response;

public record DomainSummaryResponse(
        String id,
        String name,
        String category,
        String icon,
        String description,
        long mcqCount,
        long codingCount
) {
}
