package com.skillbridge.backend.company.repository;

import com.skillbridge.backend.company.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, String> {
    Optional<Company> findByUserId(String userId);
}
