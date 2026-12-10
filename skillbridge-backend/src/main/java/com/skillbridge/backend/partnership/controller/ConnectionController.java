package com.skillbridge.backend.partnership.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.partnership.dto.request.CreateConnectionRequest;
import com.skillbridge.backend.partnership.dto.response.ConnectionSummaryResponse;
import com.skillbridge.backend.partnership.dto.response.PartnerDirectoryItemResponse;
import com.skillbridge.backend.partnership.service.ConnectionService;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ConnectionController {

    private final ConnectionService connectionService;

    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    // -------------------------------------------------------------------------
    // Company -> Institute Connections
    // -------------------------------------------------------------------------

    @GetMapping("/companies/me/connections")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<ConnectionSummaryResponse>> listCompanyConnections(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(connectionService.listForCompany(principal.getActorId())));
    }

    @PostMapping("/companies/me/connections")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<PartnerDirectoryItemResponse>> requestInstituteConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateConnectionRequest request) {
        PartnerDirectoryItemResponse item = connectionService.requestFromCompany(principal.getActorId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Connection request updated for " + item.institutionName(), item));
    }

    @PostMapping("/companies/me/connections/{connectionId}/accept")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<PartnerDirectoryItemResponse>> acceptAsCompany(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String connectionId) {
        return ResponseEntity.ok(ApiResponse.ok("Partnership accepted",
                connectionService.respondAsCompany(principal.getActorId(), connectionId, true)));
    }

    @PostMapping("/companies/me/connections/{connectionId}/decline")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<PartnerDirectoryItemResponse>> declineAsCompany(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String connectionId) {
        return ResponseEntity.ok(ApiResponse.ok("Connection request declined",
                connectionService.respondAsCompany(principal.getActorId(), connectionId, false)));
    }

    @DeleteMapping("/companies/me/connections/{connectionId}")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<Void>> removeAsCompany(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String connectionId) {
        connectionService.removeAsCompany(principal.getActorId(), connectionId);
        return ResponseEntity.ok(ApiResponse.ok("Connection removed", null));
    }

    // -------------------------------------------------------------------------
    // Institute -> Company Connections
    // -------------------------------------------------------------------------

    @GetMapping("/institutes/me/connections")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<ConnectionSummaryResponse>> listInstituteConnections(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(connectionService.listForInstitute(principal.getActorId())));
    }

    @PostMapping("/institutes/me/connections")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<PartnerDirectoryItemResponse>> requestCompanyConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateConnectionRequest request) {
        PartnerDirectoryItemResponse item = connectionService.requestFromInstitute(principal.getActorId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Connection request updated for " + item.companyName(), item));
    }

    @PostMapping("/institutes/me/connections/{connectionId}/accept")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<PartnerDirectoryItemResponse>> acceptAsInstitute(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String connectionId) {
        return ResponseEntity.ok(ApiResponse.ok("Partnership accepted",
                connectionService.respondAsInstitute(principal.getActorId(), connectionId, true)));
    }

    @PostMapping("/institutes/me/connections/{connectionId}/decline")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<PartnerDirectoryItemResponse>> declineAsInstitute(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String connectionId) {
        return ResponseEntity.ok(ApiResponse.ok("Connection request declined",
                connectionService.respondAsInstitute(principal.getActorId(), connectionId, false)));
    }

    @DeleteMapping("/institutes/me/connections/{connectionId}")
    @PreAuthorize("hasRole('INSTITUTE')")
    public ResponseEntity<ApiResponse<Void>> removeAsInstitute(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String connectionId) {
        connectionService.removeAsInstitute(principal.getActorId(), connectionId);
        return ResponseEntity.ok(ApiResponse.ok("Connection removed", null));
    }
}
