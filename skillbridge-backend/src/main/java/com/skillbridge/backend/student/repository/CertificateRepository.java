package com.skillbridge.backend.student.repository;

import com.skillbridge.backend.student.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CertificateRepository extends JpaRepository<Certificate, String> {
    List<Certificate> findByStudentIdOrderByCreatedAtDesc(String studentId);
    Optional<Certificate> findByCredentialIdIgnoreCase(String credentialId);
}
