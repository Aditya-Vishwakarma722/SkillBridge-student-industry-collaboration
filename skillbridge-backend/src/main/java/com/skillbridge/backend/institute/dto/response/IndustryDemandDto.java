package com.skillbridge.backend.institute.dto.response;

public record IndustryDemandDto(
        String skill,
        int demandRoles,
        int avgRequired,
        int maxRequired,
        int avgCohort,
        int delta,
        int evaluatedStudents,
        int meetingDemand,
        int meetingPct
) {
}
