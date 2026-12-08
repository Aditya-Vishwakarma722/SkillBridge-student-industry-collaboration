package com.skillbridge.backend.company.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.company.dto.request.UpdateAssessmentConfigRequest;
import com.skillbridge.backend.company.dto.request.UpdateAtsSettingsRequest;
import com.skillbridge.backend.company.dto.request.UpdateCompanyProfileRequest;
import com.skillbridge.backend.company.dto.response.CompanyApplicantResponse;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse.AssessmentConfigView;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse.AtsSettingsView;
import com.skillbridge.backend.company.dto.response.CompanyDashboardResponse.CompanyProfileView;
import com.skillbridge.backend.company.service.CompanyService;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/me/dashboard")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<CompanyDashboardResponse>> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(companyService.getDashboard(principal.getActorId())));
    }

    @PutMapping("/me/profile")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<CompanyProfileView>> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateCompanyProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Company profile updated",
                companyService.updateProfile(principal.getActorId(), request)));
    }

    @PutMapping("/me/assessment-config")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<AssessmentConfigView>> updateAssessmentConfig(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateAssessmentConfigRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Assessment configuration updated",
                companyService.updateAssessmentConfig(principal.getActorId(), request)));
    }

    @PutMapping("/me/ats-settings")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<AtsSettingsView>> updateAtsSettings(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateAtsSettingsRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("ATS webhook settings updated",
                companyService.updateAtsSettings(principal.getActorId(), request)));
    }

    @GetMapping("/me/applicants")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<List<CompanyApplicantResponse>>> listApplicants(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(companyService.listApplicants(principal.getActorId())));
    }

    @PostMapping("/me/applicants/{applicationId}/invite")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<CompanyApplicantResponse>> inviteApplicant(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String applicationId) {
        return ResponseEntity.ok(ApiResponse.ok("Screening invitation sent",
                companyService.sendScreeningInvite(principal.getActorId(), applicationId)));
    }
}
