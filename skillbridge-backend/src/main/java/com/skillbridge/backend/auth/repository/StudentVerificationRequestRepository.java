package com.skillbridge.backend.auth.repository;

import com.skillbridge.backend.auth.entity.StudentVerificationRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentVerificationRequestRepository extends JpaRepository<StudentVerificationRequest, String> {
    List<StudentVerificationRequest> findByInstitutionIdOrCollegeNameIgnoreCaseOrderByCreatedAtDesc(String institutionId, String collegeName);
    Optional<StudentVerificationRequest> findTopByEmailIgnoreCaseAndRollNumberIgnoreCaseOrderByCreatedAtDesc(String email, String rollNumber);
    Optional<StudentVerificationRequest> findTopByEmailIgnoreCaseOrderByCreatedAtDesc(String email);
}
