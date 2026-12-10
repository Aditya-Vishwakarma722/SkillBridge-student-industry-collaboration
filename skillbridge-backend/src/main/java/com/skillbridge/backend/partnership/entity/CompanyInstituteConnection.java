package com.skillbridge.backend.partnership.entity;

import com.skillbridge.backend.common.model.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

@Entity
@Table(
        name = "company_institute_connections",
        uniqueConstraints = @UniqueConstraint(name = "uk_company_institution", columnNames = {"company_id", "institution_id"})
)
public class CompanyInstituteConnection extends BaseAuditEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "institution_id", nullable = false, length = 64)
    private String institutionId;

    @Column(name = "initiated_by", nullable = false, length = 32)
    private String initiatedBy;

    @Column(nullable = false, length = 32)
    private String status = "PENDING";

    @Column(name = "partnership_type", nullable = false, length = 128)
    private String partnershipType = "Campus Hiring Partner";

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(name = "responded_at")
    private Instant respondedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }

    public String getInstitutionId() { return institutionId; }
    public void setInstitutionId(String institutionId) { this.institutionId = institutionId; }

    public String getInitiatedBy() { return initiatedBy; }
    public void setInitiatedBy(String initiatedBy) { this.initiatedBy = initiatedBy; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPartnershipType() { return partnershipType; }
    public void setPartnershipType(String partnershipType) { this.partnershipType = partnershipType; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public Instant getRespondedAt() { return respondedAt; }
    public void setRespondedAt(Instant respondedAt) { this.respondedAt = respondedAt; }
}
