package com.skillbridge.backend.opportunity.entity;

import com.skillbridge.backend.common.model.BaseAuditEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "opportunities")
public class Opportunity extends BaseAuditEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "company_name", nullable = false)
    private String companyName;

    @Column(name = "company_logo_icon", length = 64)
    private String companyLogoIcon = "work";

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 32)
    private String type;

    @Column(nullable = false, length = 32)
    private String category;

    @Column(length = 128)
    private String stipend;

    @Column(length = 128)
    private String duration;

    private String location;

    @Column(length = 64)
    private String deadline;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private int openings = 1;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "posted_at", nullable = false)
    private Instant postedAt = Instant.now();

    @OneToMany(mappedBy = "opportunity", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<OpportunityRequiredSkill> requiredSkills = new ArrayList<>();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getCompanyLogoIcon() { return companyLogoIcon; }
    public void setCompanyLogoIcon(String companyLogoIcon) { this.companyLogoIcon = companyLogoIcon; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getStipend() { return stipend; }
    public void setStipend(String stipend) { this.stipend = stipend; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getOpenings() { return openings; }
    public void setOpenings(int openings) { this.openings = openings; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Instant getPostedAt() { return postedAt; }
    public void setPostedAt(Instant postedAt) { this.postedAt = postedAt; }

    public List<OpportunityRequiredSkill> getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(List<OpportunityRequiredSkill> requiredSkills) { this.requiredSkills = requiredSkills; }
}
