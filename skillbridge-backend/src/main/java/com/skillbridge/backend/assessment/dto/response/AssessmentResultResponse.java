package com.skillbridge.backend.assessment.dto.response;

import com.skillbridge.backend.student.dto.response.SkillVectorItemResponse;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record AssessmentResultResponse(
        String attemptId,
        String sessionId,
        String domainName,
        int earnedPoints,
        int mcqCorrect,
        int mcqTotal,
        int mcqPoints,
        int codingQualifiedCount,
        int codingTotal,
        int codingPoints,
        int previousScore,
        int newScore,
        int timeUsedSeconds,
        boolean timedOut,
        Instant completedAt,
        List<McqReviewItem> mcqReview,
        List<CodingReviewItem> codingReview,
        List<SkillVectorItemResponse> updatedSkillMatrix
) {
    public record McqReviewItem(
            String id,
            int index,
            String difficulty,
            String platform,
            String question,
            List<String> options,
            int correctAnswer,
            Integer userAnswer,
            boolean isCorrect,
            String explanation
    ) {
    }

    public record CodingReviewItem(
            String id,
            int index,
            String title,
            String difficulty,
            String platform,
            int examplePassed,
            int exampleTotal,
            int hiddenPassed,
            int hiddenTotal,
            boolean qualified,
            int points,
            String userLanguage,
            String userCode,
            Map<String, String> solutionCode
    ) {
    }
}
