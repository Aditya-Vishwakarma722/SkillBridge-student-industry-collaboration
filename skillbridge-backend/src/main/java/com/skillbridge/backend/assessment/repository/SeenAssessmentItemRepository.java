package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.SeenAssessmentItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SeenAssessmentItemRepository extends JpaRepository<SeenAssessmentItem, String> {
    Optional<SeenAssessmentItem> findByStudentIdAndDomainNameIgnoreCase(String studentId, String domainName);
}
