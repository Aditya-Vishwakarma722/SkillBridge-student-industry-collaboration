package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.CodingTestCase;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CodingTestCaseRepository extends JpaRepository<CodingTestCase, String> {
    List<CodingTestCase> findByProblemId(String problemId);
    List<CodingTestCase> findByProblemIdAndIsHiddenFalse(String problemId);
}
