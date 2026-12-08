package com.skillbridge.backend.company.dto.request;

public record UpdateCompanyProfileRequest(
        String name,
        String industry,
        String location,
        String website,
        String description,
        String techStack,
        String hiringTrack,
        String recruiterEmail
) {
}
