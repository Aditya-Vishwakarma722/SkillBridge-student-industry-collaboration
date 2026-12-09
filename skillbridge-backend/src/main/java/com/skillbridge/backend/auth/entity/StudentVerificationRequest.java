package com.skillbridge.backend.auth.entity;

import com.skillbridge.backend.common.model.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "student_verification_requests")
public class StudentVerificationRequest extends BaseAuditEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "roll_number", nullable = false, length = 64)
    private String rollNumber;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false, length = 64)
    private String branch;

    @Column(name = "college_name", nullable = false)
    private String collegeName;

    @Column(name = "college_email")
    private String collegeEmail;

    @Column(name = "institution_id", length = 64)
    private String institutionId;

    @Column(nullable = false, length = 32)
    private String status = "PENDING";

    @Column(name = "verification_code", length = 32)
    private String verificationCode;

    @Column(name = "email_dispatched", nullable = false)
    private boolean emailDispatched = false;

    @Column(name = "email_preview", columnDefinition = "TEXT")
    private String emailPreview;

    @Column(name = "reviewed_by_user_id", length = 64)
    private String reviewedByUserId;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getCollegeEmail() { return collegeEmail; }
    public void setCollegeEmail(String collegeEmail) { this.collegeEmail = collegeEmail; }

    public String getInstitutionId() { return institutionId; }
    public void setInstitutionId(String institutionId) { this.institutionId = institutionId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }

    public boolean isEmailDispatched() { return emailDispatched; }
    public void setEmailDispatched(boolean emailDispatched) { this.emailDispatched = emailDispatched; }

    public String getEmailPreview() { return emailPreview; }
    public void setEmailPreview(String emailPreview) { this.emailPreview = emailPreview; }

    public String getReviewedByUserId() { return reviewedByUserId; }
    public void setReviewedByUserId(String reviewedByUserId) { this.reviewedByUserId = reviewedByUserId; }

    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
}
