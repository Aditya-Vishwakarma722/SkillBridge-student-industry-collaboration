package com.skillbridge.backend.opportunity.service;

import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.company.entity.Company;
import com.skillbridge.backend.company.repository.CompanyRepository;
import com.skillbridge.backend.opportunity.dto.request.CreateOpportunityRequest;
import com.skillbridge.backend.opportunity.dto.response.EligibilityResponse;
import com.skillbridge.backend.opportunity.dto.response.OpportunityResponse;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.entity.OpportunityRequiredSkill;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.student.service.StudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class OpportunityService {

    private final OpportunityRepository opportunityRepository;
    private final CompanyRepository companyRepository;
    private final StudentService studentService;
    private final EligibilityEngineService eligibilityEngine;

    public OpportunityService(OpportunityRepository opportunityRepository,
                              CompanyRepository companyRepository,
                              StudentService studentService,
                              EligibilityEngineService eligibilityEngine) {
        this.opportunityRepository = opportunityRepository;
        this.companyRepository = companyRepository;
        this.studentService = studentService;
        this.eligibilityEngine = eligibilityEngine;
    }

    @Transactional(readOnly = true)
    public List<OpportunityResponse> listOpportunities(String category, String query) {
        List<Opportunity> list = (category != null && !category.isBlank() && !"all".equalsIgnoreCase(category))
                ? opportunityRepository.findByActiveTrueAndCategoryIgnoreCaseOrderByPostedAtDesc(category.trim())
                : opportunityRepository.findByActiveTrueOrderByPostedAtDesc();

        String q = query != null ? query.trim().toLowerCase(Locale.ROOT) : "";
        return list.stream()
                .filter(o -> q.isEmpty()
                        || o.getTitle().toLowerCase(Locale.ROOT).contains(q)
                        || o.getCompanyName().toLowerCase(Locale.ROOT).contains(q)
                        || (o.getLocation() != null && o.getLocation().toLowerCase(Locale.ROOT).contains(q))
                        || (o.getDescription() != null && o.getDescription().toLowerCase(Locale.ROOT).contains(q)))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OpportunityResponse getById(String id) {
        Opportunity opp = opportunityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + id));
        return toResponse(opp);
    }

    @Transactional(readOnly = true)
    public EligibilityResponse checkEligibility(String opportunityId, String studentId) {
        Opportunity opp = opportunityRepository.findById(opportunityId)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + opportunityId));
        Map<String, Integer> studentSkills = studentService.getSkillMap(studentId);
        return eligibilityEngine.evaluate(studentSkills, toSkillMap(opp));
    }

    @Transactional
    public OpportunityResponse create(String companyId, CreateOpportunityRequest req) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));

        String type = req.type().trim();
        String lower = type.toLowerCase(Locale.ROOT);
        String category = lower.endsWith("s") ? lower : lower + "s";

        Opportunity opp = new Opportunity();
        opp.setId("opp_" + UUID.randomUUID().toString().substring(0, 8));
        opp.setCompanyId(company.getId());
        opp.setCompanyName(company.getName());
        opp.setCompanyLogoIcon(req.icon() != null && !req.icon().isBlank() ? req.icon().trim() : "work");
        opp.setTitle(req.title().trim());
        opp.setType(type);
        opp.setCategory(category);
        opp.setStipend(req.stipend() != null && !req.stipend().isBlank() ? req.stipend().trim() : "Competitive Stipend");
        opp.setDuration(req.duration() != null && !req.duration().isBlank() ? req.duration().trim() : "3-6 Months");
        opp.setLocation(req.location() != null && !req.location().isBlank() ? req.location().trim() : "Remote");
        opp.setDeadline(req.deadline() != null && !req.deadline().isBlank() ? req.deadline().trim() : "30 Dec 2026");
        opp.setDescription(req.description() != null && !req.description().isBlank()
                ? req.description().trim()
                : "Engineering role requiring verified skill thresholds.");
        opp.setOpenings(req.openings() != null ? req.openings() : 3);
        opp.setActive(true);
        opp.setPostedAt(Instant.now());

        Map<String, Integer> reqSkills = req.requiredSkills() != null && !req.requiredSkills().isEmpty()
                ? req.requiredSkills()
                : Map.of("Java", 700, "SQL", 500);

        for (Map.Entry<String, Integer> entry : reqSkills.entrySet()) {
            OpportunityRequiredSkill rs = new OpportunityRequiredSkill();
            rs.setId("ors_" + UUID.randomUUID().toString().substring(0, 8));
            rs.setOpportunity(opp);
            rs.setSkillName(entry.getKey().trim());
            rs.setRequiredScore(entry.getValue() != null ? Math.max(0, entry.getValue()) : 500);
            opp.getRequiredSkills().add(rs);
        }

        return toResponse(opportunityRepository.save(opp));
    }

    @Transactional
    public void delete(String companyId, String opportunityId) {
        Opportunity opp = opportunityRepository.findById(opportunityId)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found: " + opportunityId));
        if (!opp.getCompanyId().equals(companyId)) {
            throw new UnauthorizedActionException("You cannot delete another company's opportunity.");
        }
        opportunityRepository.delete(opp);
    }

    public Map<String, Integer> toSkillMap(Opportunity opp) {
        Map<String, Integer> map = new LinkedHashMap<>();
        if (opp.getRequiredSkills() != null) {
            for (OpportunityRequiredSkill rs : opp.getRequiredSkills()) {
                map.put(rs.getSkillName(), rs.getRequiredScore());
            }
        }
        return map;
    }

    public OpportunityResponse toResponse(Opportunity o) {
        return new OpportunityResponse(
                o.getId(),
                o.getCompanyId(),
                o.getCompanyName(),
                o.getCompanyLogoIcon(),
                o.getTitle(),
                o.getType(),
                o.getCategory(),
                o.getStipend(),
                o.getDuration(),
                o.getLocation(),
                o.getDeadline(),
                o.getDescription(),
                o.getOpenings(),
                o.isActive(),
                o.getPostedAt(),
                toSkillMap(o)
        );
    }
}
