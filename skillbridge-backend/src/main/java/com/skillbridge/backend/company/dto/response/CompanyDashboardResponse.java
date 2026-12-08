package com.skillbridge.backend.company.dto.response;

import com.skillbridge.backend.opportunity.dto.response.OpportunityResponse;

import java.util.List;

public record CompanyDashboardResponse(
        CompanyProfileView profile,
        AssessmentConfigView assessmentConfig,
        AtsSettingsView atsSettings,
        int activeListings,
        int openPositions,
        int totalApplicants,
        int screeningPending,
        int screeningPassed,
        int shortlistedCount,
        int selectedCount,
        int rejectedCount,
        int avgMatchScore,
        int conversionRate,
        List<OpportunityResponse> opportunities,
        List<CompanyApplicantResponse> applicants
) {
    public record CompanyProfileView(
            String id,
            String name,
            String email,
            String industry,
            String location,
            String website,
            String description,
            String techStack,
            String hiringTrack,
            String recruiterEmail,
            String avatarUrl
    ) {
    }

    public record AssessmentConfigView(
            int maxWarnings,
            int penaltyPerWarning,
            int examDurationMin,
            int dwellMinSec,
            int passingThreshold,
            boolean webcamProctoring,
            boolean clipboardLock
    ) {
    }

    public record AtsSettingsView(
            boolean webhookActive,
            String webhookUrl,
            String atsProvider,
            int autoShortlistScore,
            boolean requireResumeUnlock
    ) {
    }
}
