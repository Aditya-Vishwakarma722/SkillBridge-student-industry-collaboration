package com.skillbridge.backend.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "seen_assessment_items")
public class SeenAssessmentItem {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "student_id", nullable = false, length = 64)
    private String studentId;

    @Column(name = "domain_name", nullable = false, length = 128)
    private String domainName;

    @Column(name = "seen_mcq_ids_json", nullable = false, columnDefinition = "TEXT")
    private String seenMcqIdsJson = "[]";

    @Column(name = "seen_coding_ids_json", nullable = false, columnDefinition = "TEXT")
    private String seenCodingIdsJson = "[]";

    @Column(name = "attempts_count", nullable = false)
    private int attemptsCount = 0;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getDomainName() { return domainName; }
    public void setDomainName(String domainName) { this.domainName = domainName; }

    public String getSeenMcqIdsJson() { return seenMcqIdsJson; }
    public void setSeenMcqIdsJson(String seenMcqIdsJson) { this.seenMcqIdsJson = seenMcqIdsJson; }

    public String getSeenCodingIdsJson() { return seenCodingIdsJson; }
    public void setSeenCodingIdsJson(String seenCodingIdsJson) { this.seenCodingIdsJson = seenCodingIdsJson; }

    public int getAttemptsCount() { return attemptsCount; }
    public void setAttemptsCount(int attemptsCount) { this.attemptsCount = attemptsCount; }
}
