package com.skillbridge.backend.institute.dto.response;

import java.util.List;

public record DepartmentBreakdownDto(
        String department,
        int enrolled,
        int meanSkillScore,
        int platformMean,
        int readyCount,
        int readyPct,
        int applicationsCount,
        int shortlistedOrSelected,
        List<String> topCompetencies
) {
}
