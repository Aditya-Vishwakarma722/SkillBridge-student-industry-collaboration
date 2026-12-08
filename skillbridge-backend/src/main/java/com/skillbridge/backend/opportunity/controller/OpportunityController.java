package com.skillbridge.backend.opportunity.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.opportunity.dto.request.CreateOpportunityRequest;
import com.skillbridge.backend.opportunity.dto.response.EligibilityResponse;
import com.skillbridge.backend.opportunity.dto.response.OpportunityResponse;
import com.skillbridge.backend.opportunity.service.OpportunityService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/opportunities")
public class OpportunityController {

    private final OpportunityService opportunityService;

    public OpportunityController(OpportunityService opportunityService) {
        this.opportunityService = opportunityService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<OpportunityResponse>>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q) {
        return ResponseEntity.ok(ApiResponse.ok(opportunityService.listOpportunities(category, q)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OpportunityResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(opportunityService.getById(id)));
    }

    @GetMapping("/{id}/eligibility")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<EligibilityResponse>> checkEligibility(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                opportunityService.checkEligibility(id, principal.getActorId())));
    }

    @PostMapping
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<OpportunityResponse>> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOpportunityRequest request) {
        OpportunityResponse created = opportunityService.create(principal.getActorId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Opportunity created", created));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        opportunityService.delete(principal.getActorId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Opportunity deleted", null));
    }
}
