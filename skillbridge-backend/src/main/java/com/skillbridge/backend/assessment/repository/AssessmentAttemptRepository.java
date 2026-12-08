package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.AssessmentAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssessmentAttemptRepository extends JpaRepository<AssessmentAttempt, String> {
    List<AssessmentAttempt> findByStudentIdOrderByCompletedAtDesc(String studentId);
}
