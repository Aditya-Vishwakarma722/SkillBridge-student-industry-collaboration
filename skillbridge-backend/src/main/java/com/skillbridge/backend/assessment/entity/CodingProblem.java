package com.skillbridge.backend.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "coding_problems")
public class CodingProblem {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "domain_id", nullable = false, length = 64)
    private String domainId;

    @Column(nullable = false, length = 16)
    private String difficulty;

    @Column(length = 128)
    private String category;

    @Column(name = "platform_source", length = 128)
    private String platformSource;

    @Column(nullable = false)
    private String title;

    @Column(name = "description_html", nullable = false, columnDefinition = "TEXT")
    private String descriptionHtml;

    @Column(name = "input_format", columnDefinition = "TEXT")
    private String inputFormat;

    @Column(name = "output_format", columnDefinition = "TEXT")
    private String outputFormat;

    @Column(name = "constraints_json", columnDefinition = "TEXT")
    private String constraintsJson;

    @Column(name = "starter_code_json", nullable = false, columnDefinition = "TEXT")
    private String starterCodeJson;

    @Column(name = "solution_code_json", nullable = false, columnDefinition = "TEXT")
    private String solutionCodeJson;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDomainId() { return domainId; }
    public void setDomainId(String domainId) { this.domainId = domainId; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPlatformSource() { return platformSource; }
    public void setPlatformSource(String platformSource) { this.platformSource = platformSource; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescriptionHtml() { return descriptionHtml; }
    public void setDescriptionHtml(String descriptionHtml) { this.descriptionHtml = descriptionHtml; }

    public String getInputFormat() { return inputFormat; }
    public void setInputFormat(String inputFormat) { this.inputFormat = inputFormat; }

    public String getOutputFormat() { return outputFormat; }
    public void setOutputFormat(String outputFormat) { this.outputFormat = outputFormat; }

    public String getConstraintsJson() { return constraintsJson; }
    public void setConstraintsJson(String constraintsJson) { this.constraintsJson = constraintsJson; }

    public String getStarterCodeJson() { return starterCodeJson; }
    public void setStarterCodeJson(String starterCodeJson) { this.starterCodeJson = starterCodeJson; }

    public String getSolutionCodeJson() { return solutionCodeJson; }
    public void setSolutionCodeJson(String solutionCodeJson) { this.solutionCodeJson = solutionCodeJson; }
}
