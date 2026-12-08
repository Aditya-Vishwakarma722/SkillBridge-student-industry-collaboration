package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.AssessmentSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface AssessmentSessionRepository extends JpaRepository<AssessmentSession, String> {
    List<AssessmentSession> findByStatusAndExpiresAtBefore(String status, Instant cutoff);
    List<AssessmentSession> findByStudentIdAndStatus(String studentId, String status);
}
