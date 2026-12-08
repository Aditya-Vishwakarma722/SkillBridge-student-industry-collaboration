package com.skillbridge.backend.institute.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.institute.dto.request.AssignTrainingRequest;
import com.skillbridge.backend.institute.dto.response.InstituteDashboardResponse;
import com.skillbridge.backend.institute.service.InstituteAnalyticsService;
import com.skillbridge.backend.proctoring.dto.response.ViolationStatusResponse;
import com.skillbridge.backend.security.UserPrincipal;
import com.skillbridge.backend.student.dto.response.StudentProfileResponse;
import com.skillbridge.backend.student.dto.response.TrainingModuleResponse;
import jakarta.validation.Valid;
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

@RestController
@RequestMapping("/api/v1/institutes")
public class InstituteController {

    private final InstituteAnalyticsService analyticsService;

    public InstituteController(InstituteAnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/me/dashboard")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<InstituteDashboardResponse>> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getDashboard(principal.getActorId())));
    }

    @GetMapping("/me/students")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<List<StudentProfileResponse>>> listStudents(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.listCohortStudents(principal.getActorId())));
    }

    @PostMapping("/me/students/{studentId}/trainings")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<TrainingModuleResponse>> assignTraining(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String studentId,
            @Valid @RequestBody AssignTrainingRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Training module assigned",
                analyticsService.assignTraining(principal.getActorId(), studentId, request)));
    }

    @PostMapping("/me/students/{studentId}/unban")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<ViolationStatusResponse>> unbanStudent(@PathVariable String studentId) {
        return ResponseEntity.ok(ApiResponse.ok("Student account unbanned",
                analyticsService.unbanStudent(studentId)));
    }
}
