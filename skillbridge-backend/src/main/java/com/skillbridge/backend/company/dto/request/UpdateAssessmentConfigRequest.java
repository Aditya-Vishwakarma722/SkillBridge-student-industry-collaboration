package com.skillbridge.backend.company.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record UpdateAssessmentConfigRequest(
        @Min(1) @Max(20) Integer maxWarnings,
        @Min(0) @Max(500) Integer penaltyPerWarning,
        @Min(5) @Max(180) Integer examDurationMin,
        @Min(0) @Max(120) Integer dwellMinSec,
        @Min(1) @Max(20) Integer passingThreshold,
        Boolean webcamProctoring,
        Boolean clipboardLock
) {
}
