package com.skillbridge.backend.institute.dto.response;

import com.skillbridge.backend.application.dto.response.ApplicationResponse;
import com.skillbridge.backend.student.dto.response.StudentProfileResponse;

import java.util.List;
import java.util.Map;

public record InstituteDashboardResponse(
        String institutionId,
        String collegeName,
        String location,
        String website,
        Integer totalCapacity,
        int totalStudents,
        int meanSkillScore,
        int tier1Count,
        int tier2Count,
        int tier3Count,
        int readyPercentage,
        String placementRate,
        int flaggedCount,
        int bannedCount,
        Map<String, SkillAggregateDto> skillTotals,
        List<DepartmentBreakdownDto> deptBreakdown,
        List<IndustryDemandDto> industryDemandComparison,
        PlacementFunnelDto funnel,
        List<StudentProfileResponse> students,
        List<ApplicationResponse> applications
) {
    public record SkillAggregateDto(
            int ready,
            int needImprovement,
            int totalScore,
            int count
    ) {
    }
}
