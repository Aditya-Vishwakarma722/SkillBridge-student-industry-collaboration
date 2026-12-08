package com.skillbridge.backend.student.entity;

import com.skillbridge.backend.common.model.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "assigned_trainings")
public class AssignedTraining extends BaseAuditEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "student_id", nullable = false, length = 64)
    private String studentId;

    @Column(name = "assigned_by_institution_id", length = 64)
    private String assignedByInstitutionId;

    @Column(nullable = false)
    private String topic;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(name = "assigned_date", nullable = false, length = 32)
    private String assignedDate;

    @Column(nullable = false, length = 32)
    private String status = "IN_PROGRESS";

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getAssignedByInstitutionId() { return assignedByInstitutionId; }
    public void setAssignedByInstitutionId(String assignedByInstitutionId) { this.assignedByInstitutionId = assignedByInstitutionId; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public String getAssignedDate() { return assignedDate; }
    public void setAssignedDate(String assignedDate) { this.assignedDate = assignedDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
