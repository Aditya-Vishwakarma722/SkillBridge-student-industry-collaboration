package com.skillbridge.backend.assessment.controller;

import com.skillbridge.backend.assessment.dto.request.RunProblemCodeRequest;
import com.skillbridge.backend.assessment.dto.request.StartAssessmentRequest;
import com.skillbridge.backend.assessment.dto.request.SubmitAssessmentRequest;
import com.skillbridge.backend.assessment.dto.response.AssessmentResultResponse;
import com.skillbridge.backend.assessment.dto.response.AssessmentSessionResponse;
import com.skillbridge.backend.assessment.dto.response.DomainSummaryResponse;
import com.skillbridge.backend.assessment.dto.response.ProblemRunOutcomeResponse;
import com.skillbridge.backend.assessment.service.AssessmentSessionService;
import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/assessments")
public class AssessmentController {

    private final AssessmentSessionService assessmentService;

    public AssessmentController(AssessmentSessionService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @GetMapping("/domains")
    public ResponseEntity<ApiResponse<List<DomainSummaryResponse>>> listDomains() {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.listDomains()));
    }

    @PostMapping("/sessions")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AssessmentSessionResponse>> startSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody StartAssessmentRequest request) {
        AssessmentSessionResponse session = assessmentService.startSession(principal.getActorId(), request.domainName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Assessment session started", session));
    }

    @PostMapping("/sessions/{sessionId}/run")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ProblemRunOutcomeResponse>> runProblem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String sessionId,
            @Valid @RequestBody RunProblemCodeRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                assessmentService.runProblem(principal.getActorId(), sessionId, request)));
    }

    @PostMapping("/sessions/{sessionId}/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AssessmentResultResponse>> submitSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String sessionId,
            @RequestBody SubmitAssessmentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Assessment graded",
                assessmentService.submitSession(principal.getActorId(), sessionId, request)));
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHistory(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getHistory(principal.getActorId())));
    }
}
