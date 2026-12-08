package com.skillbridge.backend.student.service;

import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.student.dto.request.CreateCertificateRequest;
import com.skillbridge.backend.student.dto.response.CertificateResponse;
import com.skillbridge.backend.student.entity.Certificate;
import com.skillbridge.backend.student.repository.CertificateRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final FileStorageService fileStorageService;

    public CertificateService(CertificateRepository certificateRepository, FileStorageService fileStorageService) {
        this.certificateRepository = certificateRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public List<CertificateResponse> listForStudent(String studentId) {
        return certificateRepository.findByStudentIdOrderByCreatedAtDesc(studentId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CertificateResponse addCertificate(String studentId, CreateCertificateRequest req, MultipartFile attachment) {
        Certificate cert = new Certificate();
        cert.setId("cert_" + UUID.randomUUID().toString().substring(0, 8));
        cert.setStudentId(studentId);
        cert.setName(req.name().trim());
        cert.setIssuer(req.issuer().trim());
        cert.setIssueDate(req.issueDate() != null && !req.issueDate().isBlank()
                ? req.issueDate().trim()
                : LocalDate.now().format(DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH)));
        cert.setCredentialId(req.credentialId() != null && !req.credentialId().isBlank()
                ? req.credentialId().trim()
                : "SB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        cert.setVerificationUrl(req.verificationUrl());

        if (attachment != null && !attachment.isEmpty()) {
            String storedPath = fileStorageService.storeFile(attachment, "certificates");
            cert.setFileName(attachment.getOriginalFilename());
            cert.setFileStoragePath(storedPath);
        } else {
            cert.setFileName(req.fileName());
        }

        return toResponse(certificateRepository.save(cert));
    }

    @Transactional
    public void deleteCertificate(String studentId, String certificateId) {
        Certificate cert = certificateRepository.findById(certificateId)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + certificateId));
        if (!cert.getStudentId().equals(studentId)) {
            throw new UnauthorizedActionException("You cannot delete another student's certificate.");
        }
        certificateRepository.delete(cert);
    }

    @Transactional(readOnly = true)
    public CertificateResponse verifyByCredentialId(String credentialId) {
        Certificate cert = certificateRepository.findByCredentialIdIgnoreCase(credentialId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No verifiable credential found for ID: " + credentialId));
        return toResponse(cert);
    }

    public CertificateResponse toResponse(Certificate c) {
        return new CertificateResponse(
                c.getId(),
                c.getStudentId(),
                c.getName(),
                c.getIssuer(),
                c.getIssueDate(),
                c.getCredentialId(),
                c.getVerificationUrl(),
                c.getFileName(),
                c.getFileStoragePath() != null
        );
    }
}
