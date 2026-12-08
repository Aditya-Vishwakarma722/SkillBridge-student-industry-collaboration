package com.skillbridge.backend.proctoring.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.proctoring.dto.request.ProctorEventRequest;
import com.skillbridge.backend.proctoring.dto.response.ViolationStatusResponse;
import com.skillbridge.backend.proctoring.service.ProctoringService;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/proctoring")
public class ProctoringController {

    private final ProctoringService proctoringService;

    public ProctoringController(ProctoringService proctoringService) {
        this.proctoringService = proctoringService;
    }

    @GetMapping("/status")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ViolationStatusResponse>> getStatus(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(proctoringService.getStatus(principal.getActorId())));
    }

    @PostMapping("/events")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ViolationStatusResponse>> recordEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProctorEventRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Proctoring event processed",
                proctoringService.recordEvent(principal.getActorId(), request)));
    }

    @PostMapping("/demo-reset")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ViolationStatusResponse>> resetDemoCheats(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Demo restriction counter reset",
                proctoringService.resetDemoCheats(principal.getActorId())));
    }
}
