package com.skillbridge.backend.partnership.dto.response;

import java.util.List;

public record ConnectionSummaryResponse(
        int connectedCount,
        int incomingCount,
        int sentCount,
        int partnerReachCount,
        List<PartnerDirectoryItemResponse> directory
) {
}
