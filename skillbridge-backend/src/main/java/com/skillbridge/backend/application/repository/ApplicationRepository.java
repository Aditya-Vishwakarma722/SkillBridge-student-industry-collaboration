package com.skillbridge.backend.application.repository;

import com.skillbridge.backend.application.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, String> {
    List<Application> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<Application> findByOpportunityIdInOrderByCreatedAtDesc(List<String> opportunityIds);
    List<Application> findByStudentIdInOrderByCreatedAtDesc(List<String> studentIds);
    Optional<Application> findByStudentIdAndOpportunityId(String studentId, String opportunityId);
    boolean existsByStudentIdAndOpportunityId(String studentId, String opportunityId);
}
