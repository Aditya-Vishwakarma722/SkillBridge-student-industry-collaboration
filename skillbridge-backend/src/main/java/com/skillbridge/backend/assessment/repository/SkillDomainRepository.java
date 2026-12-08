package com.skillbridge.backend.assessment.repository;

import com.skillbridge.backend.assessment.entity.SkillDomain;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SkillDomainRepository extends JpaRepository<SkillDomain, String> {
    Optional<SkillDomain> findByNameIgnoreCase(String name);
}
