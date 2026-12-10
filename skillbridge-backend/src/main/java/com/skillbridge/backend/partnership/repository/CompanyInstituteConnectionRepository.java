package com.skillbridge.backend.partnership.repository;

import com.skillbridge.backend.partnership.entity.CompanyInstituteConnection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CompanyInstituteConnectionRepository extends JpaRepository<CompanyInstituteConnection, String> {
    List<CompanyInstituteConnection> findByCompanyIdOrderByUpdatedAtDesc(String companyId);
    List<CompanyInstituteConnection> findByInstitutionIdOrderByUpdatedAtDesc(String institutionId);
    List<CompanyInstituteConnection> findByCompanyIdAndStatus(String companyId, String status);
    List<CompanyInstituteConnection> findByInstitutionIdAndStatus(String institutionId, String status);
    Optional<CompanyInstituteConnection> findByCompanyIdAndInstitutionId(String companyId, String institutionId);
}
