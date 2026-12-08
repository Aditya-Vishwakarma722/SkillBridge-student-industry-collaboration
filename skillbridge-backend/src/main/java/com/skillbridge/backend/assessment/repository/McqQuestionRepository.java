package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.McqQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface McqQuestionRepository extends JpaRepository<McqQuestion, String> {
    List<McqQuestion> findByDomainId(String domainId);
    List<McqQuestion> findByDomainIdAndDifficultyIgnoreCase(String domainId, String difficulty);
}
