package com.skillbridge.backend.opportunity.dto.response;

import java.time.Instant;
import java.util.Map;

public record OpportunityResponse(
        String id,
        String companyId,
        String companyName,
        String companyLogoIcon,
        String title,
        String type,
        String category,
        String stipend,
        String duration,
        String location,
        String deadline,
        String description,
        int openings,
        boolean active,
        Instant postedAt,
        Map<String, Integer> requiredSkills
) {
}
