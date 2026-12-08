package com.skillbridge.backend.company.repository;

import com.skillbridge.backend.company.entity.CompanyAtsSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyAtsSettingsRepository extends JpaRepository<CompanyAtsSettings, String> {
}
