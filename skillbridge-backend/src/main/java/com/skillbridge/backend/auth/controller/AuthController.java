package com.skillbridge.backend.auth.controller;

import com.skillbridge.backend.auth.dto.request.DemoSwitchRequest;
import com.skillbridge.backend.auth.dto.request.LoginRequest;
import com.skillbridge.backend.auth.dto.request.RefreshTokenRequest;
import com.skillbridge.backend.auth.dto.request.RegisterCompanyRequest;
import com.skillbridge.backend.auth.dto.request.RegisterInstituteRequest;
import com.skillbridge.backend.auth.dto.request.RegisterStudentRequest;
import com.skillbridge.backend.auth.dto.response.AuthResponse;
import com.skillbridge.backend.auth.dto.response.UserSummaryResponse;
import com.skillbridge.backend.auth.service.AuthService;
import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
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
