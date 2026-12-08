package com.skillbridge.backend.institute.dto.response;

public record PlacementFunnelDto(
        int applied,
        int screening,
        int shortlisted,
        int selected
) {
}
