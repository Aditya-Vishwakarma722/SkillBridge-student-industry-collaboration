package com.skillbridge.backend.auth.controller;

import com.skillbridge.backend.auth.dto.request.CreateStudentVerificationRequest;
import com.skillbridge.backend.auth.dto.request.DemoSwitchRequest;
import com.skillbridge.backend.auth.dto.request.LoginRequest;
import com.skillbridge.backend.auth.dto.request.RefreshTokenRequest;
import com.skillbridge.backend.auth.dto.request.RegisterCompanyRequest;
import com.skillbridge.backend.auth.dto.request.RegisterInstituteRequest;
import com.skillbridge.backend.auth.dto.request.RegisterStudentRequest;
import com.skillbridge.backend.auth.dto.response.AuthResponse;
import com.skillbridge.backend.auth.dto.response.StudentVerificationResponse;
import com.skillbridge.backend.auth.dto.response.UserSummaryResponse;
import com.skillbridge.backend.auth.service.AuthService;
import com.skillbridge.backend.auth.service.StudentVerificationService;
import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final StudentVerificationService verificationService;
    private final InstitutionRepository institutionRepository;

    public AuthController(AuthService authService,
                          StudentVerificationService verificationService,
                          InstitutionRepository institutionRepository) {
        this.authService = authService;
        this.verificationService = verificationService;
        this.institutionRepository = institutionRepository;
    }

    @GetMapping("/institutes")
    public ResponseEntity<ApiResponse<List<Map<String, String>>>> listInstitutes() {
        List<Map<String, String>> list = institutionRepository.findAllWithUser().stream()
                .map(i -> Map.of(
                        "id", i.getId(),
                        "name", i.getName(),
                        "email", i.getUser() != null && i.getUser().getEmail() != null ? i.getUser().getEmail() : "",
                        "location", i.getLocation() != null ? i.getLocation() : ""
                ))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/institutes/resolve")
    public ResponseEntity<ApiResponse<Map<String, String>>> resolveInstituteByEmail(
            @RequestParam String collegeEmail) {
        var inst = verificationService.resolveInstitutionByCollegeEmail(collegeEmail);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "id", inst.getId(),
                "name", inst.getName(),
                "email", inst.getUser().getEmail(),
                "location", inst.getLocation() != null ? inst.getLocation() : ""
        )));
    }

    @PostMapping("/student-verification/request")
    public ResponseEntity<ApiResponse<StudentVerificationResponse>> requestStudentVerification(
            @Valid @RequestBody CreateStudentVerificationRequest request) {
        StudentVerificationResponse res = verificationService.submitRequest(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Verification request sent to " + res.collegeName(), res));
    }

    @GetMapping("/student-verification/status")
    public ResponseEntity<ApiResponse<StudentVerificationResponse>> getVerificationStatus(
            @RequestParam String email,
            @RequestParam(required = false) String rollNumber) {
        return ResponseEntity.ok(ApiResponse.ok(verificationService.getPublicStatus(email, rollNumber)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Authenticated", authService.login(request)));
    }

    @PostMapping("/register/student")
    public ResponseEntity<ApiResponse<AuthResponse>> registerStudent(@Valid @RequestBody RegisterStudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Student account created", authService.registerStudent(request)));
    }

    @PostMapping("/register/company")
    public ResponseEntity<ApiResponse<AuthResponse>> registerCompany(@Valid @RequestBody RegisterCompanyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Company account created", authService.registerCompany(request)));
    }

    @PostMapping("/register/institute")
    public ResponseEntity<ApiResponse<AuthResponse>> registerInstitute(@Valid @RequestBody RegisterInstituteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Institute account created", authService.registerInstitute(request)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed", authService.refresh(request)));
    }

    @PostMapping("/demo-switch")
    public ResponseEntity<ApiResponse<AuthResponse>> demoSwitch(@Valid @RequestBody DemoSwitchRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Demo session switched", authService.demoSwitch(request)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> me(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(authService.getSummary(principal)));
    }
}
