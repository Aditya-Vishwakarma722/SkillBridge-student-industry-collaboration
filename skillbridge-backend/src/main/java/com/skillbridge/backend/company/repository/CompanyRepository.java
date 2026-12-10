package com.skillbridge.backend.company.repository;

import com.skillbridge.backend.company.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, String> {
    Optional<Company> findByUserId(String userId);

    @Query("SELECT c FROM Company c JOIN FETCH c.user")
    List<Company> findAllWithUser();
}
