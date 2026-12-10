package com.skillbridge.backend.partnership.service;

import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.exception.UnauthorizedActionException;
import com.skillbridge.backend.company.entity.Company;
import com.skillbridge.backend.company.repository.CompanyRepository;
import com.skillbridge.backend.institute.entity.Institution;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import com.skillbridge.backend.opportunity.entity.Opportunity;
import com.skillbridge.backend.opportunity.repository.OpportunityRepository;
import com.skillbridge.backend.partnership.dto.request.CreateConnectionRequest;
import com.skillbridge.backend.partnership.dto.response.ConnectionSummaryResponse;
import com.skillbridge.backend.partnership.dto.response.PartnerDirectoryItemResponse;
import com.skillbridge.backend.partnership.entity.CompanyInstituteConnection;
import com.skillbridge.backend.partnership.repository.CompanyInstituteConnectionRepository;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.entity.StudentSkill;
import com.skillbridge.backend.student.repository.StudentRepository;
import com.skillbridge.backend.student.repository.StudentSkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class ConnectionService {

    private final CompanyInstituteConnectionRepository connectionRepository;
    private final CompanyRepository companyRepository;
    private final InstitutionRepository institutionRepository;
    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final OpportunityRepository opportunityRepository;

    public ConnectionService(CompanyInstituteConnectionRepository connectionRepository,
                             CompanyRepository companyRepository,
                             InstitutionRepository institutionRepository,
                             StudentRepository studentRepository,
                             StudentSkillRepository studentSkillRepository,
                             OpportunityRepository opportunityRepository) {
        this.connectionRepository = connectionRepository;
        this.companyRepository = companyRepository;
        this.institutionRepository = institutionRepository;
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.opportunityRepository = opportunityRepository;
    }

    @Transactional(readOnly = true)
    public ConnectionSummaryResponse listForCompany(String companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));

        Map<String, CompanyInstituteConnection> connByInst = new HashMap<>();
        connectionRepository.findByCompanyIdOrderByUpdatedAtDesc(companyId)
                .forEach(c -> connByInst.put(c.getInstitutionId(), c));

        List<Institution> institutions = institutionRepository.findAllWithUser();
        List<Student> allStudents = studentRepository.findAll();
        Map<String, Integer> readyStudentFlag = buildStudentReadinessMap();

        int connectedCount = 0;
        int incomingCount = 0;
        int sentCount = 0;
        int partnerReachCount = 0;

        List<PartnerDirectoryItemResponse> items = new java.util.ArrayList<>();
        for (Institution inst : institutions) {
            CompanyInstituteConnection conn = connByInst.get(inst.getId());
            List<Student> cohort = allStudents.stream()
                    .filter(s -> inst.getId().equals(s.getInstitutionId())
                            || (s.getCollegeName() != null && s.getCollegeName().equalsIgnoreCase(inst.getName())))
                    .toList();
            int cohortSize = cohort.size();
            int readyCount = (int) cohort.stream()
                    .filter(s -> readyStudentFlag.getOrDefault(s.getId(), 0) >= 700)
                    .count();
            int readyPct = cohortSize > 0 ? (int) Math.round((readyCount * 100.0) / cohortSize) : 0;

            String status = conn != null ? conn.getStatus() : "NONE";
            String direction = resolveDirection(status, conn != null ? conn.getInitiatedBy() : null, "COMPANY");

            if ("CONNECTED".equals(status)) {
                connectedCount++;
                partnerReachCount += cohortSize;
            } else if ("INCOMING".equals(direction)) {
                incomingCount++;
            } else if ("SENT".equals(direction)) {
                sentCount++;
            }

            items.add(new PartnerDirectoryItemResponse(
                    conn != null ? conn.getId() : null,
                    company.getId(),
                    company.getName(),
                    inst.getId(),
                    inst.getName(),
                    inst.getId(),
                    inst.getName(),
                    "INSTITUTE",
                    inst.getLocation() != null && !inst.getLocation().isBlank() ? inst.getLocation() : "Academic Institution",
                    inst.getLocation(),
                    inst.getUser() != null ? inst.getUser().getEmail() : "",
                    inst.getWebsite(),
                    status,
                    conn != null ? conn.getInitiatedBy() : null,
                    direction,
                    conn != null ? conn.getPartnershipType() : null,
                    conn != null ? conn.getNote() : null,
                    cohortSize,
                    "Cohort Students",
                    readyPct,
                    "Tier 1 Ready %",
                    conn != null ? conn.getRespondedAt() : null,
                    conn != null ? conn.getUpdatedAt() : null
            ));
        }

        return new ConnectionSummaryResponse(connectedCount, incomingCount, sentCount, partnerReachCount, items);
    }

    @Transactional(readOnly = true)
    public ConnectionSummaryResponse listForInstitute(String institutionId) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));

        Map<String, CompanyInstituteConnection> connByComp = new HashMap<>();
        connectionRepository.findByInstitutionIdOrderByUpdatedAtDesc(institutionId)
                .forEach(c -> connByComp.put(c.getCompanyId(), c));

        List<Company> companies = companyRepository.findAllWithUser();
        List<Opportunity> activeOpps = opportunityRepository.findByActiveTrueOrderByPostedAtDesc();

        int connectedCount = 0;
        int incomingCount = 0;
        int sentCount = 0;
        int partnerReachCount = 0;

        List<PartnerDirectoryItemResponse> items = new java.util.ArrayList<>();
        for (Company comp : companies) {
            CompanyInstituteConnection conn = connByComp.get(comp.getId());
            List<Opportunity> compOpps = activeOpps.stream()
                    .filter(o -> comp.getId().equals(o.getCompanyId()))
                    .toList();
            int activeRoles = compOpps.size();
            int openSeats = compOpps.stream().mapToInt(Opportunity::getOpenings).sum();

            String status = conn != null ? conn.getStatus() : "NONE";
            String direction = resolveDirection(status, conn != null ? conn.getInitiatedBy() : null, "INSTITUTE");

            if ("CONNECTED".equals(status)) {
                connectedCount++;
                partnerReachCount += openSeats;
            } else if ("INCOMING".equals(direction)) {
                incomingCount++;
            } else if ("SENT".equals(direction)) {
                sentCount++;
            }

            items.add(new PartnerDirectoryItemResponse(
                    conn != null ? conn.getId() : null,
                    comp.getId(),
                    comp.getName(),
                    inst.getId(),
                    inst.getName(),
                    comp.getId(),
                    comp.getName(),
                    "COMPANY",
                    comp.getIndustry() != null && !comp.getIndustry().isBlank() ? comp.getIndustry() : "Corporate Partner",
                    comp.getLocation(),
                    comp.getUser() != null ? comp.getUser().getEmail() : "",
                    comp.getWebsite(),
                    status,
                    conn != null ? conn.getInitiatedBy() : null,
                    direction,
                    conn != null ? conn.getPartnershipType() : null,
                    conn != null ? conn.getNote() : null,
                    activeRoles,
                    "Active Drives",
                    openSeats,
                    "Open Seats",
                    conn != null ? conn.getRespondedAt() : null,
                    conn != null ? conn.getUpdatedAt() : null
            ));
        }

        return new ConnectionSummaryResponse(connectedCount, incomingCount, sentCount, partnerReachCount, items);
    }

    @Transactional
    public PartnerDirectoryItemResponse requestFromCompany(String companyId, CreateConnectionRequest req) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));
        Institution inst = institutionRepository.findById(req.targetId())
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + req.targetId()));

        upsertConnection(company.getId(), inst.getId(), "COMPANY", req.partnershipType(), req.note());
        return listForCompany(companyId).directory().stream()
                .filter(d -> d.institutionId().equals(inst.getId()))
                .findFirst()
                .orElseThrow();
    }

    @Transactional
    public PartnerDirectoryItemResponse requestFromInstitute(String institutionId, CreateConnectionRequest req) {
        Institution inst = institutionRepository.findById(institutionId)
                .orElseThrow(() -> new ResourceNotFoundException("Institution not found: " + institutionId));
        Company company = companyRepository.findById(req.targetId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + req.targetId()));

        upsertConnection(company.getId(), inst.getId(), "INSTITUTE", req.partnershipType(), req.note());
        return listForInstitute(institutionId).directory().stream()
                .filter(d -> d.companyId().equals(company.getId()))
                .findFirst()
                .orElseThrow();
    }

    @Transactional
    public PartnerDirectoryItemResponse respondAsCompany(String companyId, String connectionId, boolean accept) {
        CompanyInstituteConnection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found: " + connectionId));
        if (!conn.getCompanyId().equals(companyId)) {
            throw new UnauthorizedActionException("You cannot respond to another company's connection.");
        }
        if (!"PENDING".equalsIgnoreCase(conn.getStatus())) {
            throw new BusinessRuleException("This connection request has already been handled.");
        }
        if ("COMPANY".equalsIgnoreCase(conn.getInitiatedBy())) {
            throw new BusinessRuleException("Only the receiving institute can accept an outgoing request.");
        }

        conn.setStatus(accept ? "CONNECTED" : "DECLINED");
        conn.setRespondedAt(Instant.now());
        connectionRepository.save(conn);

        return listForCompany(companyId).directory().stream()
                .filter(d -> d.institutionId().equals(conn.getInstitutionId()))
                .findFirst()
                .orElseThrow();
    }

    @Transactional
    public PartnerDirectoryItemResponse respondAsInstitute(String institutionId, String connectionId, boolean accept) {
        CompanyInstituteConnection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found: " + connectionId));
        if (!conn.getInstitutionId().equals(institutionId)) {
            throw new UnauthorizedActionException("You cannot respond to another institute's connection.");
        }
        if (!"PENDING".equalsIgnoreCase(conn.getStatus())) {
            throw new BusinessRuleException("This connection request has already been handled.");
        }
        if ("INSTITUTE".equalsIgnoreCase(conn.getInitiatedBy())) {
            throw new BusinessRuleException("Only the receiving company can accept an outgoing request.");
        }

        conn.setStatus(accept ? "CONNECTED" : "DECLINED");
        conn.setRespondedAt(Instant.now());
        connectionRepository.save(conn);

        return listForInstitute(institutionId).directory().stream()
                .filter(d -> d.companyId().equals(conn.getCompanyId()))
                .findFirst()
                .orElseThrow();
    }

    @Transactional
    public void removeAsCompany(String companyId, String connectionId) {
        CompanyInstituteConnection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found: " + connectionId));
        if (!conn.getCompanyId().equals(companyId)) {
            throw new UnauthorizedActionException("You cannot remove another company's partnership.");
        }
        connectionRepository.delete(conn);
    }

    @Transactional
    public void removeAsInstitute(String institutionId, String connectionId) {
        CompanyInstituteConnection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found: " + connectionId));
        if (!conn.getInstitutionId().equals(institutionId)) {
            throw new UnauthorizedActionException("You cannot remove another institute's partnership.");
        }
        connectionRepository.delete(conn);
    }

    @Transactional(readOnly = true)
    public Set<String> getConnectedInstitutionIdsForCompany(String companyId) {
        Set<String> ids = new HashSet<>();
        connectionRepository.findByCompanyIdAndStatus(companyId, "CONNECTED")
                .forEach(c -> ids.add(c.getInstitutionId()));
        return ids;
    }

    @Transactional(readOnly = true)
    public Set<String> getConnectedCompanyIdsForInstitution(String institutionId) {
        Set<String> ids = new HashSet<>();
        connectionRepository.findByInstitutionIdAndStatus(institutionId, "CONNECTED")
                .forEach(c -> ids.add(c.getCompanyId()));
        return ids;
    }

    private void upsertConnection(String companyId, String institutionId, String initiatedBy, String partnershipType, String note) {
        CompanyInstituteConnection existing = connectionRepository.findByCompanyIdAndInstitutionId(companyId, institutionId)
                .orElse(null);

        String typeVal = (partnershipType != null && !partnershipType.isBlank())
                ? partnershipType.trim()
                : "Campus Hiring Partner";
        String noteVal = (note != null && !note.isBlank()) ? note.trim() : null;

        if (existing != null) {
            if ("CONNECTED".equalsIgnoreCase(existing.getStatus())) {
                throw new BusinessRuleException("Partnership is already active.");
            }
            if ("PENDING".equalsIgnoreCase(existing.getStatus())) {
                if (!existing.getInitiatedBy().equalsIgnoreCase(initiatedBy)) {
                    // Mutual request -> automatically establish partnership just like LinkedIn
                    existing.setStatus("CONNECTED");
                    existing.setRespondedAt(Instant.now());
                    connectionRepository.save(existing);
                    return;
                }
                throw new BusinessRuleException("Connection request is already pending.");
            }
            existing.setInitiatedBy(initiatedBy);
            existing.setStatus("PENDING");
            existing.setPartnershipType(typeVal);
            existing.setNote(noteVal);
            existing.setRespondedAt(null);
            connectionRepository.save(existing);
            return;
        }

        CompanyInstituteConnection created = new CompanyInstituteConnection();
        created.setId("conn_" + UUID.randomUUID().toString().substring(0, 8));
        created.setCompanyId(companyId);
        created.setInstitutionId(institutionId);
        created.setInitiatedBy(initiatedBy);
        created.setStatus("PENDING");
        created.setPartnershipType(typeVal);
        created.setNote(noteVal);
        connectionRepository.save(created);
    }

    private String resolveDirection(String status, String initiatedBy, String viewerRole) {
        if ("CONNECTED".equalsIgnoreCase(status)) return "CONNECTED";
        if ("PENDING".equalsIgnoreCase(status)) {
            return viewerRole.equalsIgnoreCase(initiatedBy) ? "SENT" : "INCOMING";
        }
        return "NONE";
    }

    private Map<String, Integer> buildStudentReadinessMap() {
        Map<String, List<Integer>> byStudent = new LinkedHashMap<>();
        for (StudentSkill sk : studentSkillRepository.findAll()) {
            if ("Platform Activities".equalsIgnoreCase(sk.getSkillName())) continue;
            byStudent.computeIfAbsent(sk.getStudentId(), k -> new java.util.ArrayList<>()).add(sk.getScore());
        }
        Map<String, Integer> meanMap = new HashMap<>();
        byStudent.forEach((sid, list) -> {
            int mean = list.isEmpty() ? 0 : (int) Math.round(list.stream().mapToInt(Integer::intValue).average().orElse(0));
            meanMap.put(sid, mean);
        });
        return meanMap;
    }
}
