package com.skillbridge.backend.opportunity.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.util.Map;

public record CreateOpportunityRequest(
        @NotBlank String title,
        @NotBlank String type,
        String stipend,
        String duration,
        String location,
        String deadline,
        String description,
        String icon,
        @Min(1) Integer openings,
        Map<String, Integer> requiredSkills
) {
}
