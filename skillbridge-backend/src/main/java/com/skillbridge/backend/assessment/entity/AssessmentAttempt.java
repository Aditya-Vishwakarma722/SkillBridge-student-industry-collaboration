package com.skillbridge.backend.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "assessment_attempts")
public class AssessmentAttempt {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "session_id", length = 64)
    private String sessionId;

    @Column(name = "student_id", nullable = false, length = 64)
    private String studentId;

    @Column(name = "domain_name", nullable = false, length = 128)
    private String domainName;

    @Column(name = "earned_points", nullable = false)
    private int earnedPoints;

    @Column(name = "mcq_correct", nullable = false)
    private int mcqCorrect;

    @Column(name = "mcq_points", nullable = false)
    private int mcqPoints;

    @Column(name = "coding_qualified_count", nullable = false)
    private int codingQualifiedCount;

    @Column(name = "coding_points", nullable = false)
    private int codingPoints;

    @Column(name = "previous_score", nullable = false)
    private int previousScore;

    @Column(name = "new_score", nullable = false)
    private int newScore;

    @Column(name = "time_used_seconds", nullable = false)
    private int timeUsedSeconds;

    @Column(name = "timed_out", nullable = false)
    private boolean timedOut = false;

    @Column(name = "review_snapshot_json", columnDefinition = "TEXT")
    private String reviewSnapshotJson;

    @Column(name = "completed_at", nullable = false)
    private Instant completedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDomainName() { return domainName; }
    public void setDomainName(String domainName) { this.domainName = domainName; }

    public int getEarnedPoints() { return earnedPoints; }
    public void setEarnedPoints(int earnedPoints) { this.earnedPoints = earnedPoints; }

    public int getMcqCorrect() { return mcqCorrect; }
    public void setMcqCorrect(int mcqCorrect) { this.mcqCorrect = mcqCorrect; }

    public int getMcqPoints() { return mcqPoints; }
    public void setMcqPoints(int mcqPoints) { this.mcqPoints = mcqPoints; }

    public int getCodingQualifiedCount() { return codingQualifiedCount; }
    public void setCodingQualifiedCount(int codingQualifiedCount) { this.codingQualifiedCount = codingQualifiedCount; }

    public int getCodingPoints() { return codingPoints; }
    public void setCodingPoints(int codingPoints) { this.codingPoints = codingPoints; }

    public int getPreviousScore() { return previousScore; }
    public void setPreviousScore(int previousScore) { this.previousScore = previousScore; }

    public int getNewScore() { return newScore; }
    public void setNewScore(int newScore) { this.newScore = newScore; }

    public int getTimeUsedSeconds() { return timeUsedSeconds; }
    public void setTimeUsedSeconds(int timeUsedSeconds) { this.timeUsedSeconds = timeUsedSeconds; }

    public boolean isTimedOut() { return timedOut; }
    public void setTimedOut(boolean timedOut) { this.timedOut = timedOut; }

    public String getReviewSnapshotJson() { return reviewSnapshotJson; }
    public void setReviewSnapshotJson(String reviewSnapshotJson) { this.reviewSnapshotJson = reviewSnapshotJson; }

    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
