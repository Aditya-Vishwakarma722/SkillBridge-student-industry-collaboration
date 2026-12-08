package com.skillbridge.backend.application.service;

import com.skillbridge.backend.application.dto.response.OfferLetterResponse;
import com.skillbridge.backend.application.entity.Application;
import com.skillbridge.backend.application.entity.OfferLetter;
import com.skillbridge.backend.application.repository.ApplicationRepository;
import com.skillbridge.backend.application.repository.OfferLetterRepository;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class OfferService {

    private final OfferLetterRepository offerRepository;
    private final ApplicationRepository applicationRepository;
    private final OpportunityRepository opportunityRepository;
    private final StudentRepository studentRepository;

    public OfferService(OfferLetterRepository offerRepository,
                        ApplicationRepository applicationRepository,
                        OpportunityRepository opportunityRepository,
                        StudentRepository studentRepository) {
        this.offerRepository = offerRepository;
        this.applicationRepository = applicationRepository;
        this.opportunityRepository = opportunityRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public OfferLetterResponse issueOfferForApplication(Application app, Opportunity opp) {
        OfferLetter existing = offerRepository.findByApplicationId(app.getId()).orElse(null);
        if (existing != null) {
            return toResponse(existing, app, opp);
        }

        Student student = studentRepository.findByIdWithUser(app.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + app.getStudentId()));

        String firstName = student.getUser().getFullName().split("\\s+")[0]
                .replaceAll("[^A-Za-z0-9]", "")
                .toUpperCase(Locale.ROOT);
        String suffix = UUID.randomUUID().toString().substring(0, 4).toUpperCase(Locale.ROOT);

        OfferLetter offer = new OfferLetter();
        offer.setId("off_" + UUID.randomUUID().toString().substring(0, 8));
        offer.setApplicationId(app.getId());
        offer.setCredentialCode("SB-OFF-2026-" + firstName + "-" + suffix);
        offer.setCompensationPackage(opp.getStipend());
        offer.setIssuedAt(Instant.now());
        offer.setStatus("ISSUED");
        OfferLetter saved = offerRepository.save(offer);
        return toResponse(saved, app, opp);
    }

    @Transactional(readOnly = true)
    public List<OfferLetterResponse> listOffersForStudent(String studentId) {
        List<Application> apps = applicationRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
        if (apps.isEmpty()) return List.of();
        List<String> appIds = apps.stream().map(Application::getId).toList();
        return offerRepository.findByApplicationIdInOrderByIssuedAtDesc(appIds).stream()
                .map(o -> toResponse(o))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferLetterResponse> listOffersForCompany(String companyId) {
        List<String> oppIds = opportunityRepository.findByCompanyIdOrderByPostedAtDesc(companyId)
                .stream().map(Opportunity::getId).toList();
        if (oppIds.isEmpty()) return List.of();
        List<String> appIds = applicationRepository.findByOpportunityIdInOrderByCreatedAtDesc(oppIds)
                .stream().map(Application::getId).toList();
        if (appIds.isEmpty()) return List.of();
        return offerRepository.findByApplicationIdInOrderByIssuedAtDesc(appIds).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OfferLetterResponse updateOfferStatus(String studentId, String offerId, String status) {
        OfferLetter offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Offer letter not found: " + offerId));
        Application app = applicationRepository.findById(offer.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found for offer"));
        if (!app.getStudentId().equals(studentId)) {
            throw new UnauthorizedActionException("You cannot respond to another student's offer letter.");
        }
        offer.setStatus(status);
        return toResponse(offerRepository.save(offer), app, null);
    }

    @Transactional(readOnly = true)
    public OfferLetterResponse verifyCredential(String credentialCode) {
        OfferLetter offer = offerRepository.findByCredentialCodeIgnoreCase(credentialCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Offer credential not found: " + credentialCode));
        return toResponse(offer);
    }

    private OfferLetterResponse toResponse(OfferLetter offer) {
        Application app = applicationRepository.findById(offer.getApplicationId()).orElse(null);
        Opportunity opp = app != null ? opportunityRepository.findById(app.getOpportunityId()).orElse(null) : null;
        return toResponse(offer, app, opp);
    }

    private OfferLetterResponse toResponse(OfferLetter offer, Application app, Opportunity opp) {
        if (opp == null && app != null) {
            opp = opportunityRepository.findById(app.getOpportunityId()).orElse(null);
        }
        Student student = app != null ? studentRepository.findByIdWithUser(app.getStudentId()).orElse(null) : null;
        return new OfferLetterResponse(
                offer.getId(),
                offer.getApplicationId(),
                offer.getCredentialCode(),
                app != null ? app.getStudentId() : null,
                student != null ? student.getUser().getFullName() : "",
                opp != null ? opp.getCompanyId() : null,
                opp != null ? opp.getCompanyName() : "",
                opp != null ? opp.getTitle() : "",
                offer.getCompensationPackage(),
                offer.getIssuedAt(),
                offer.getStatus()
        );
    }
}
