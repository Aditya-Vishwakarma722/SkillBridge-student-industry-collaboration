package com.skillbridge.backend.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "coding_test_cases")
public class CodingTestCase {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "problem_id", nullable = false, length = 64)
    private String problemId;

    @Column(nullable = false, length = 128)
    private String label;

    @Column(name = "is_hidden", nullable = false)
    private boolean isHidden = false;

    @Column(name = "input_json", nullable = false, columnDefinition = "TEXT")
    private String inputJson;

    @Column(name = "expected_output_json", nullable = false, columnDefinition = "TEXT")
    private String expectedOutputJson;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProblemId() { return problemId; }
    public void setProblemId(String problemId) { this.problemId = problemId; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }

    public boolean isHidden() { return isHidden; }
    public void setHidden(boolean hidden) { isHidden = hidden; }

    public String getInputJson() { return inputJson; }
    public void setInputJson(String inputJson) { this.inputJson = inputJson; }

    public String getExpectedOutputJson() { return expectedOutputJson; }
    public void setExpectedOutputJson(String expectedOutputJson) { this.expectedOutputJson = expectedOutputJson; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
}
