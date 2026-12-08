package com.skillbridge.backend.application.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "offer_letters")
public class OfferLetter {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "application_id", nullable = false, unique = true, length = 64)
    private String applicationId;

    @Column(name = "credential_code", nullable = false, unique = true, length = 128)
    private String credentialCode;

    @Column(name = "compensation_package", length = 128)
    private String compensationPackage;

    @Column(name = "issued_at", nullable = false)
    private Instant issuedAt = Instant.now();

    @Column(nullable = false, length = 32)
    private String status = "ISSUED";

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getApplicationId() { return applicationId; }
    public void setApplicationId(String applicationId) { this.applicationId = applicationId; }

    public String getCredentialCode() { return credentialCode; }
    public void setCredentialCode(String credentialCode) { this.credentialCode = credentialCode; }

    public String getCompensationPackage() { return compensationPackage; }
    public void setCompensationPackage(String compensationPackage) { this.compensationPackage = compensationPackage; }

    public Instant getIssuedAt() { return issuedAt; }
    public void setIssuedAt(Instant issuedAt) { this.issuedAt = issuedAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
