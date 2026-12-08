package com.skillbridge.backend.proctoring.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "violation_logs")
public class ViolationLog {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "student_id", nullable = false, length = 64)
    private String studentId;

    @Column(name = "session_id", length = 64)
    private String sessionId;

    @Column(name = "domain_name", length = 128)
    private String domainName;

    @Column(nullable = false, length = 512)
    private String reason;

    @Column(name = "count_at_event", nullable = false)
    private int countAtEvent;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getDomainName() { return domainName; }
    public void setDomainName(String domainName) { this.domainName = domainName; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public int getCountAtEvent() { return countAtEvent; }
    public void setCountAtEvent(int countAtEvent) { this.countAtEvent = countAtEvent; }

    public Instant getOccurredAt() { return occurredAt; }
    public void setOccurredAt(Instant occurredAt) { this.occurredAt = occurredAt; }
}
