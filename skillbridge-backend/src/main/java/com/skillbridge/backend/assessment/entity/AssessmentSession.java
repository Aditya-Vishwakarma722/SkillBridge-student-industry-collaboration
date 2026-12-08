package com.skillbridge.backend.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "assessment_sessions")
public class AssessmentSession {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "student_id", nullable = false, length = 64)
    private String studentId;

    @Column(name = "domain_id", nullable = false, length = 64)
    private String domainId;

    @Column(name = "domain_name", nullable = false, length = 128)
    private String domainName;

    @Column(name = "assigned_mcq_ids_json", nullable = false, columnDefinition = "TEXT")
    private String assignedMcqIdsJson;

    @Column(name = "assigned_coding_ids_json", nullable = false, columnDefinition = "TEXT")
    private String assignedCodingIdsJson;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false, length = 32)
    private String status = "ACTIVE";

    @Column(name = "warnings_count", nullable = false)
    private int warningsCount = 0;

    @Column(name = "dwell_times_json", columnDefinition = "TEXT")
    private String dwellTimesJson;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDomainId() { return domainId; }
    public void setDomainId(String domainId) { this.domainId = domainId; }

    public String getDomainName() { return domainName; }
    public void setDomainName(String domainName) { this.domainName = domainName; }

    public String getAssignedMcqIdsJson() { return assignedMcqIdsJson; }
    public void setAssignedMcqIdsJson(String assignedMcqIdsJson) { this.assignedMcqIdsJson = assignedMcqIdsJson; }

    public String getAssignedCodingIdsJson() { return assignedCodingIdsJson; }
    public void setAssignedCodingIdsJson(String assignedCodingIdsJson) { this.assignedCodingIdsJson = assignedCodingIdsJson; }

    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getWarningsCount() { return warningsCount; }
    public void setWarningsCount(int warningsCount) { this.warningsCount = warningsCount; }

    public String getDwellTimesJson() { return dwellTimesJson; }
    public void setDwellTimesJson(String dwellTimesJson) { this.dwellTimesJson = dwellTimesJson; }
}
