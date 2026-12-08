package com.skillbridge.backend.assessment;

import com.skillbridge.backend.assessment.service.AssessmentSessionService;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AssessmentScoringTest {

    @Test
    void mcqScoringUsesFloorHalfWithNoNegativeMarking() {
        assertThat(AssessmentSessionService.calculateMcqPoints(0)).isEqualTo(0);
        assertThat(AssessmentSessionService.calculateMcqPoints(1)).isEqualTo(0);
        assertThat(AssessmentSessionService.calculateMcqPoints(2)).isEqualTo(1);
        assertThat(AssessmentSessionService.calculateMcqPoints(15)).isEqualTo(7);
        assertThat(AssessmentSessionService.calculateMcqPoints(20)).isEqualTo(10);
    }

    @Test
    void codingQualificationRequiresAtLeastTwoVisibleAndTwoHiddenCases() {
        assertThat(AssessmentSessionService.isCodingQualified(3, 1)).isFalse();
        assertThat(AssessmentSessionService.isCodingQualified(1, 3)).isFalse();
        assertThat(AssessmentSessionService.isCodingQualified(2, 2)).isTrue();
        assertThat(AssessmentSessionService.isCodingQualified(3, 3)).isTrue();
    }

    @Test
    void totalAssessmentPointsCapAtTwenty() {
        assertThat(AssessmentSessionService.calculateTotalAssessmentPoints(20, 5)).isEqualTo(20);
        assertThat(AssessmentSessionService.calculateTotalAssessmentPoints(19, 3)).isEqualTo(15);
        assertThat(AssessmentSessionService.calculateTotalAssessmentPoints(0, 0)).isEqualTo(0);
    }
}
