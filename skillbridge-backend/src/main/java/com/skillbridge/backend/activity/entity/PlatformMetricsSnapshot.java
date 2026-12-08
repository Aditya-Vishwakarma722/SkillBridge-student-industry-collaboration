package com.skillbridge.backend.activity.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "platform_metrics")
public class PlatformMetricsSnapshot {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "student_id", nullable = false, unique = true, length = 64)
    private String studentId;

    @Column(name = "total_score", nullable = false)
    private int totalScore = 0;

    @Column(name = "github_json", columnDefinition = "TEXT")
    private String githubJson;

    @Column(name = "leetcode_json", columnDefinition = "TEXT")
    private String leetcodeJson;

    @Column(name = "hackerrank_json", columnDefinition = "TEXT")
    private String hackerrankJson;

    @Column(name = "last_synced_at", nullable = false)
    private Instant lastSyncedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public int getTotalScore() { return totalScore; }
    public void setTotalScore(int totalScore) { this.totalScore = totalScore; }

    public String getGithubJson() { return githubJson; }
    public void setGithubJson(String githubJson) { this.githubJson = githubJson; }

    public String getLeetcodeJson() { return leetcodeJson; }
    public void setLeetcodeJson(String leetcodeJson) { this.leetcodeJson = leetcodeJson; }

    public String getHackerrankJson() { return hackerrankJson; }
    public void setHackerrankJson(String hackerrankJson) { this.hackerrankJson = hackerrankJson; }

    public Instant getLastSyncedAt() { return lastSyncedAt; }
    public void setLastSyncedAt(Instant lastSyncedAt) { this.lastSyncedAt = lastSyncedAt; }
}
