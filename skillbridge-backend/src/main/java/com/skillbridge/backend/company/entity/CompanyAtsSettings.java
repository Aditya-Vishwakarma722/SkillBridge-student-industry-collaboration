package com.skillbridge.backend.company.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "company_ats_settings")
public class CompanyAtsSettings {

    @Id
    @Column(name = "company_id", length = 64)
    private String companyId;

    @Column(name = "webhook_active", nullable = false)
    private boolean webhookActive = false;

    @Column(name = "webhook_url", length = 512)
    private String webhookUrl;

    @Column(name = "ats_provider", length = 128)
    private String atsProvider = "Workday & Greenhouse";

    @Column(name = "auto_shortlist_score", nullable = false)
    private int autoShortlistScore = 17;

    @Column(name = "require_resume_unlock", nullable = false)
    private boolean requireResumeUnlock = true;

    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }

    public boolean isWebhookActive() { return webhookActive; }
    public void setWebhookActive(boolean webhookActive) { this.webhookActive = webhookActive; }

    public String getWebhookUrl() { return webhookUrl; }
    public void setWebhookUrl(String webhookUrl) { this.webhookUrl = webhookUrl; }

    public String getAtsProvider() { return atsProvider; }
    public void setAtsProvider(String atsProvider) { this.atsProvider = atsProvider; }

    public int getAutoShortlistScore() { return autoShortlistScore; }
    public void setAutoShortlistScore(int autoShortlistScore) { this.autoShortlistScore = autoShortlistScore; }

    public boolean isRequireResumeUnlock() { return requireResumeUnlock; }
    public void setRequireResumeUnlock(boolean requireResumeUnlock) { this.requireResumeUnlock = requireResumeUnlock; }
}
