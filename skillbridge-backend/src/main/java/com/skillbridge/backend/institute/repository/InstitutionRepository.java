package com.skillbridge.backend.institute.repository;

import com.skillbridge.backend.institute.entity.Institution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InstitutionRepository extends JpaRepository<Institution, String> {
    Optional<Institution> findByUserId(String userId);
    Optional<Institution> findByNameIgnoreCase(String name);
}
