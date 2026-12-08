package com.skillbridge.backend.student.entity;

import com.skillbridge.backend.auth.entity.User;
import com.skillbridge.backend.common.model.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "students")
public class Student extends BaseAuditEntity {

    @Id
    @Column(length = 64)
    private String id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "institution_id", length = 64)
    private String institutionId;

    @Column(name = "college_name", nullable = false)
    private String collegeName;

    @Column(nullable = false, length = 64)
    private String department = "CSE";

    @Column(name = "roll_number", length = 64)
    private String rollNumber;

    @Column(name = "academic_year", length = 64)
    private String academicYear;

    @Column(length = 16)
    private String cgpa;

    @Column(length = 64)
    private String phone;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "resume_file_name")
    private String resumeFileName;

    @Column(name = "resume_storage_path", length = 512)
    private String resumeStoragePath;

    @Column(name = "github_url", length = 512)
    private String githubUrl;

    @Column(name = "github_repo_url", length = 512)
    private String githubRepoUrl;

    @Column(name = "leetcode_url", length = 512)
    private String leetcodeUrl;

    @Column(name = "hackerrank_url", length = 512)
    private String hackerrankUrl;

    @Column(name = "linkedin_url", length = 512)
    private String linkedinUrl;

    @Column(name = "violations_count", nullable = false)
    private int violationsCount = 0;

    @Column(name = "is_banned", nullable = false)
    private boolean isBanned = false;

    @Column(name = "ban_status", length = 512)
    private String banStatus;

    @Column(name = "is_demo", nullable = false)
    private boolean isDemo = false;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getInstitutionId() { return institutionId; }
    public void setInstitutionId(String institutionId) { this.institutionId = institutionId; }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public String getCgpa() { return cgpa; }
    public void setCgpa(String cgpa) { this.cgpa = cgpa; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getResumeFileName() { return resumeFileName; }
    public void setResumeFileName(String resumeFileName) { this.resumeFileName = resumeFileName; }

    public String getResumeStoragePath() { return resumeStoragePath; }
    public void setResumeStoragePath(String resumeStoragePath) { this.resumeStoragePath = resumeStoragePath; }

    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }

    public String getGithubRepoUrl() { return githubRepoUrl; }
    public void setGithubRepoUrl(String githubRepoUrl) { this.githubRepoUrl = githubRepoUrl; }

    public String getLeetcodeUrl() { return leetcodeUrl; }
    public void setLeetcodeUrl(String leetcodeUrl) { this.leetcodeUrl = leetcodeUrl; }

    public String getHackerrankUrl() { return hackerrankUrl; }
    public void setHackerrankUrl(String hackerrankUrl) { this.hackerrankUrl = hackerrankUrl; }

    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }

    public int getViolationsCount() { return violationsCount; }
    public void setViolationsCount(int violationsCount) { this.violationsCount = violationsCount; }

    public boolean isBanned() { return isBanned; }
    public void setBanned(boolean banned) { isBanned = banned; }

    public String getBanStatus() { return banStatus; }
    public void setBanStatus(String banStatus) { this.banStatus = banStatus; }

    public boolean isDemo() { return isDemo; }
    public void setDemo(boolean demo) { isDemo = demo; }
}
