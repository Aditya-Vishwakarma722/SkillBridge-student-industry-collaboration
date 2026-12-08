package com.skillbridge.backend.application.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "screening_sessions")
public class ScreeningSession {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "application_id", nullable = false, length = 64)
    private String applicationId;

    @Column(name = "assigned_mcq_ids_json", nullable = false, columnDefinition = "TEXT")
    private String assignedMcqIdsJson;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false, length = 32)
    private String status = "ACTIVE";

    private Integer score;

    @Column(name = "dwell_times_json", columnDefinition = "TEXT")
    private String dwellTimesJson;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getApplicationId() { return applicationId; }
    public void setApplicationId(String applicationId) { this.applicationId = applicationId; }

    public String getAssignedMcqIdsJson() { return assignedMcqIdsJson; }
    public void setAssignedMcqIdsJson(String assignedMcqIdsJson) { this.assignedMcqIdsJson = assignedMcqIdsJson; }

    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public String getDwellTimesJson() { return dwellTimesJson; }
    public void setDwellTimesJson(String dwellTimesJson) { this.dwellTimesJson = dwellTimesJson; }

    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
}
