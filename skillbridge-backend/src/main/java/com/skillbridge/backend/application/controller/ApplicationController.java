package com.skillbridge.backend.application.controller;

import com.skillbridge.backend.application.dto.request.SubmitScreeningRequest;
import com.skillbridge.backend.application.dto.request.UpdateApplicationStatusRequest;
import com.skillbridge.backend.application.dto.response.ApplicationResponse;
import com.skillbridge.backend.application.dto.response.ScreeningResultResponse;
import com.skillbridge.backend.application.dto.response.ScreeningStartResponse;
import com.skillbridge.backend.application.service.ApplicationService;
import com.skillbridge.backend.application.service.ScreeningService;
import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final ScreeningService screeningService;

    public ApplicationController(ApplicationService applicationService, ScreeningService screeningService) {
        this.applicationService = applicationService;
        this.screeningService = screeningService;
    }

    @PostMapping("/apply/{opportunityId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ApplicationResponse>> apply(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String opportunityId) {
        ApplicationResponse app = applicationService.apply(principal.getActorId(), opportunityId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Application submitted", app));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> myApplications(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(applicationService.listForStudent(principal.getActorId())));
    }

    @PostMapping("/{applicationId}/screening/start")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ScreeningStartResponse>> startScreening(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String applicationId) {
        return ResponseEntity.ok(ApiResponse.ok("Screening test started",
                screeningService.startScreening(principal.getActorId(), applicationId)));
    }

    @PostMapping("/{applicationId}/screening/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ScreeningResultResponse>> submitScreening(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String applicationId,
            @RequestBody SubmitScreeningRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Screening graded",
                screeningService.submitScreening(principal.getActorId(), applicationId, request)));
    }

    @PatchMapping("/{applicationId}/status")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String applicationId,
            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Application status updated",
                applicationService.updateStatus(principal.getActorId(), applicationId, request.status())));
    }
}
