package com.skillbridge.backend.student.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.security.UserPrincipal;
import com.skillbridge.backend.student.dto.request.CreateCertificateRequest;
import com.skillbridge.backend.student.dto.response.CertificateResponse;
import com.skillbridge.backend.student.service.CertificateService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/certificates")
public class CertificateController {

    private final CertificateService certificateService;

    public CertificateController(CertificateService certificateService) {
        this.certificateService = certificateService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<CertificateResponse>>> listMyCertificates(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(certificateService.listForStudent(principal.getActorId())));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<CertificateResponse>> createCertificateJson(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateCertificateRequest request) {
        CertificateResponse created = certificateService.addCertificate(principal.getActorId(), request, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Certificate added", created));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<CertificateResponse>> createCertificateMultipart(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("name") String name,
            @RequestParam("issuer") String issuer,
            @RequestParam(value = "issueDate", required = false) String issueDate,
            @RequestParam(value = "credentialId", required = false) String credentialId,
            @RequestParam(value = "verificationUrl", required = false) String verificationUrl,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        CreateCertificateRequest req = new CreateCertificateRequest(
                name, issuer, issueDate, credentialId, verificationUrl,
                file != null ? file.getOriginalFilename() : null);
        CertificateResponse created = certificateService.addCertificate(principal.getActorId(), req, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Certificate added", created));
    }

    @DeleteMapping("/{certificateId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Void>> deleteCertificate(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String certificateId) {
        certificateService.deleteCertificate(principal.getActorId(), certificateId);
        return ResponseEntity.ok(ApiResponse.ok("Certificate removed", null));
    }

    @GetMapping("/verify/{credentialId}")
    public ResponseEntity<ApiResponse<CertificateResponse>> verifyCredential(@PathVariable String credentialId) {
        return ResponseEntity.ok(ApiResponse.ok("Credential verified",
                certificateService.verifyByCredentialId(credentialId)));
    }
}
