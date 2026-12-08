package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.CodingProblem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CodingProblemRepository extends JpaRepository<CodingProblem, String> {
    List<CodingProblem> findByDomainId(String domainId);
    List<CodingProblem> findByDomainIdAndDifficultyIgnoreCase(String domainId, String difficulty);
}
