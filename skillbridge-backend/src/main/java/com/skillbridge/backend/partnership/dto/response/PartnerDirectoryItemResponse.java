package com.skillbridge.backend.partnership.dto.response;

import java.time.Instant;

public record PartnerDirectoryItemResponse(
        String connectionId,
        String companyId,
        String companyName,
        String institutionId,
        String institutionName,
        String partnerId,
        String partnerName,
        String partnerRole,
        String subtitle,
        String location,
        String email,
        String website,
        String status,
        String initiatedBy,
        String direction,
        String partnershipType,
        String note,
        int primaryStat,
        String primaryStatLabel,
        int secondaryStat,
        String secondaryStatLabel,
        Instant respondedAt,
        Instant updatedAt
) {
}
