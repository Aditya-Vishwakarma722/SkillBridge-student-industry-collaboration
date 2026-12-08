package com.skillbridge.backend.application.entity;

import com.skillbridge.backend.common.model.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "applications")
public class Application extends BaseAuditEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "student_id", nullable = false, length = 64)
    private String studentId;

    @Column(name = "opportunity_id", nullable = false, length = 64)
    private String opportunityId;

    @Column(name = "match_score", nullable = false)
    private int matchScore;

    @Column(nullable = false, length = 32)
    private String status = "Screening";

    @Column(name = "screening_score")
    private Integer screeningScore;

    @Column(name = "screening_total", nullable = false)
    private int screeningTotal = 20;

    @Column(name = "screening_invited", nullable = false)
    private boolean screeningInvited = false;

    @Column(name = "screening_invited_at", length = 32)
    private String screeningInvitedAt;

    @Column(name = "resume_unlocked", nullable = false)
    private boolean resumeUnlocked = false;

    @Column(name = "skill_scores_snapshot_json", columnDefinition = "TEXT")
    private String skillScoresSnapshotJson;

    @Column(name = "applied_date", nullable = false, length = 32)
    private String appliedDate;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getOpportunityId() { return opportunityId; }
    public void setOpportunityId(String opportunityId) { this.opportunityId = opportunityId; }

    public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getScreeningScore() { return screeningScore; }
    public void setScreeningScore(Integer screeningScore) { this.screeningScore = screeningScore; }

    public int getScreeningTotal() { return screeningTotal; }
    public void setScreeningTotal(int screeningTotal) { this.screeningTotal = screeningTotal; }

    public boolean isScreeningInvited() { return screeningInvited; }
    public void setScreeningInvited(boolean screeningInvited) { this.screeningInvited = screeningInvited; }

    public String getScreeningInvitedAt() { return screeningInvitedAt; }
    public void setScreeningInvitedAt(String screeningInvitedAt) { this.screeningInvitedAt = screeningInvitedAt; }

    public boolean isResumeUnlocked() { return resumeUnlocked; }
    public void setResumeUnlocked(boolean resumeUnlocked) { this.resumeUnlocked = resumeUnlocked; }

    public String getSkillScoresSnapshotJson() { return skillScoresSnapshotJson; }
    public void setSkillScoresSnapshotJson(String skillScoresSnapshotJson) { this.skillScoresSnapshotJson = skillScoresSnapshotJson; }

    public String getAppliedDate() { return appliedDate; }
    public void setAppliedDate(String appliedDate) { this.appliedDate = appliedDate; }
}
