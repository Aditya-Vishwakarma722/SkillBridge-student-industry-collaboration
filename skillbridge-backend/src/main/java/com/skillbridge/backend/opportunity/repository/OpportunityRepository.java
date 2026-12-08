package com.skillbridge.backend.opportunity.repository;

import com.skillbridge.backend.opportunity.entity.Opportunity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OpportunityRepository extends JpaRepository<Opportunity, String> {
    List<Opportunity> findByActiveTrueOrderByPostedAtDesc();
    List<Opportunity> findByActiveTrueAndCategoryIgnoreCaseOrderByPostedAtDesc(String category);
    List<Opportunity> findByCompanyIdOrderByPostedAtDesc(String companyId);
}
