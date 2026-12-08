package com.skillbridge.backend.application.repository;

import com.skillbridge.backend.application.entity.OfferLetter;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OfferLetterRepository extends JpaRepository<OfferLetter, String> {
    Optional<OfferLetter> findByApplicationId(String applicationId);
    Optional<OfferLetter> findByCredentialCodeIgnoreCase(String credentialCode);
    List<OfferLetter> findByApplicationIdInOrderByIssuedAtDesc(List<String> applicationIds);
}
