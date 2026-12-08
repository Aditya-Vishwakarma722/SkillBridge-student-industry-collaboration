package com.skillbridge.backend.company.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "company_assessment_config")
public class CompanyAssessmentConfig {

    @Id
    @Column(name = "company_id", length = 64)
    private String companyId;

    @Column(name = "max_warnings", nullable = false)
    private int maxWarnings = 5;

    @Column(name = "penalty_per_warning", nullable = false)
    private int penaltyPerWarning = 50;

    @Column(name = "exam_duration_min", nullable = false)
    private int examDurationMin = 20;

    @Column(name = "dwell_min_sec", nullable = false)
    private int dwellMinSec = 10;

    @Column(name = "passing_threshold", nullable = false)
    private int passingThreshold = 15;

    @Column(name = "webcam_proctoring", nullable = false)
    private boolean webcamProctoring = true;

    @Column(name = "clipboard_lock", nullable = false)
    private boolean clipboardLock = true;

    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }

    public int getMaxWarnings() { return maxWarnings; }
    public void setMaxWarnings(int maxWarnings) { this.maxWarnings = maxWarnings; }

    public int getPenaltyPerWarning() { return penaltyPerWarning; }
    public void setPenaltyPerWarning(int penaltyPerWarning) { this.penaltyPerWarning = penaltyPerWarning; }

    public int getExamDurationMin() { return examDurationMin; }
    public void setExamDurationMin(int examDurationMin) { this.examDurationMin = examDurationMin; }

    public int getDwellMinSec() { return dwellMinSec; }
    public void setDwellMinSec(int dwellMinSec) { this.dwellMinSec = dwellMinSec; }

    public int getPassingThreshold() { return passingThreshold; }
    public void setPassingThreshold(int passingThreshold) { this.passingThreshold = passingThreshold; }

    public boolean isWebcamProctoring() { return webcamProctoring; }
    public void setWebcamProctoring(boolean webcamProctoring) { this.webcamProctoring = webcamProctoring; }

    public boolean isClipboardLock() { return clipboardLock; }
    public void setClipboardLock(boolean clipboardLock) { this.clipboardLock = clipboardLock; }
}
