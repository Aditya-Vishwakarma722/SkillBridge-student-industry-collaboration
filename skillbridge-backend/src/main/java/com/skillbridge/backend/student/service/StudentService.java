package com.skillbridge.backend.student.service;

import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.util.SkillNameNormalizer;
import com.skillbridge.backend.institute.repository.InstitutionRepository;
import com.skillbridge.backend.student.dto.request.UpdateStudentProfileRequest;
import com.skillbridge.backend.student.dto.response.SkillVectorItemResponse;
import com.skillbridge.backend.student.dto.response.StudentProfileResponse;
import com.skillbridge.backend.student.dto.response.TrainingModuleResponse;
import com.skillbridge.backend.student.entity.AssignedTraining;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.entity.StudentSkill;
import com.skillbridge.backend.student.repository.AssignedTrainingRepository;
import com.skillbridge.backend.student.repository.StudentRepository;
import com.skillbridge.backend.student.repository.StudentSkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final AssignedTrainingRepository trainingRepository;
    private final CertificateService certificateService;
    private final InstitutionRepository institutionRepository;
    private final FileStorageService fileStorageService;

    public StudentService(StudentRepository studentRepository,
                          StudentSkillRepository studentSkillRepository,
                          AssignedTrainingRepository trainingRepository,
                          CertificateService certificateService,
                          InstitutionRepository institutionRepository,
                          FileStorageService fileStorageService) {
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.trainingRepository = trainingRepository;
        this.certificateService = certificateService;
        this.institutionRepository = institutionRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public StudentProfileResponse getProfile(String studentId) {
        Student student = studentRepository.findByIdWithUser(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        return toProfileResponse(student);
    }

    @Transactional
    public StudentProfileResponse updateProfile(String studentId, UpdateStudentProfileRequest req) {
        Student student = studentRepository.findByIdWithUser(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        if (req.name() != null && !req.name().isBlank()) student.getUser().setFullName(req.name().trim());
        if (req.college() != null && !req.college().isBlank()) {
            student.setCollegeName(req.college().trim());
            institutionRepository.findByNameIgnoreCase(student.getCollegeName())
                    .ifPresent(inst -> student.setInstitutionId(inst.getId()));
        }
        if (req.department() != null && !req.department().isBlank()) student.setDepartment(req.department().trim());
        if (req.academicYear() != null) student.setAcademicYear(req.academicYear().trim());
        if (req.cgpa() != null) student.setCgpa(req.cgpa().trim());
        if (req.phone() != null) student.setPhone(req.phone().trim());
        if (req.bio() != null) student.setBio(req.bio().trim());
        if (req.githubUrl() != null) student.setGithubUrl(req.githubUrl().trim());
        if (req.githubRepoUrl() != null) student.setGithubRepoUrl(req.githubRepoUrl().trim());
        if (req.leetcodeUrl() != null) student.setLeetcodeUrl(req.leetcodeUrl().trim());
        if (req.hackerrankUrl() != null) student.setHackerrankUrl(req.hackerrankUrl().trim());
        if (req.linkedinUrl() != null) student.setLinkedinUrl(req.linkedinUrl().trim());

        studentRepository.save(student);
        return toProfileResponse(student);
    }

    @Transactional
    public String uploadResume(String studentId, MultipartFile file) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        String storedPath = fileStorageService.storeFile(file, "resumes");
        student.setResumeFileName(file.getOriginalFilename());
        student.setResumeStoragePath(storedPath);
        studentRepository.save(student);
        return student.getResumeFileName();
    }

    @Transactional(readOnly = true)
    public Map<String, Integer> getSkillMap(String studentId) {
        Map<String, Integer> map = new LinkedHashMap<>();
        for (StudentSkill sk : studentSkillRepository.findByStudentId(studentId)) {
            map.put(sk.getSkillName(), sk.getScore());
        }
        return map;
    }

    @Transactional(readOnly = true)
    public List<SkillVectorItemResponse> getSkillMatrix(String studentId) {
        return studentSkillRepository.findByStudentId(studentId).stream()
                .map(sk -> new SkillVectorItemResponse(sk.getSkillName(), sk.getScore(), SkillNameNormalizer.tierForScore(sk.getScore())))
                .toList();
    }

    @Transactional
    public int addSkillScore(String studentId, String domainName, int delta) {
        String normalized = SkillNameNormalizer.normalize(domainName);
        StudentSkill skill = studentSkillRepository.findByStudentIdAndSkillNameIgnoreCase(studentId, normalized)
                .orElseGet(() -> {
                    StudentSkill created = new StudentSkill();
                    created.setId("sk_" + UUID.randomUUID().toString().substring(0, 8));
                    created.setStudentId(studentId);
                    created.setSkillName(normalized);
                    created.setScore(0);
                    return created;
                });
        int updated = Math.max(0, skill.getScore() + delta);
        skill.setScore(updated);
        skill.setUpdatedAt(Instant.now());
        studentSkillRepository.save(skill);
        return updated;
    }

    @Transactional
    public void setSkillScore(String studentId, String skillName, int newScore) {
        String normalized = SkillNameNormalizer.normalize(skillName);
        StudentSkill skill = studentSkillRepository.findByStudentIdAndSkillNameIgnoreCase(studentId, normalized)
                .orElseGet(() -> {
                    StudentSkill created = new StudentSkill();
                    created.setId("sk_" + UUID.randomUUID().toString().substring(0, 8));
                    created.setStudentId(studentId);
                    created.setSkillName(normalized);
                    return created;
                });
        skill.setScore(Math.max(0, newScore));
        skill.setUpdatedAt(Instant.now());
        studentSkillRepository.save(skill);
    }

    @Transactional(readOnly = true)
    public List<TrainingModuleResponse> listTrainings(String studentId) {
        return trainingRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(this::toTrainingResponse)
                .toList();
    }

    @Transactional
    public TrainingModuleResponse completeTraining(String studentId, String trainingId) {
        AssignedTraining tr = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new ResourceNotFoundException("Training not found: " + trainingId));
        if (!tr.getStudentId().equals(studentId)) {
            throw new ResourceNotFoundException("Training not found for student.");
        }
        tr.setStatus("COMPLETED");
        return toTrainingResponse(trainingRepository.save(tr));
    }

    public TrainingModuleResponse toTrainingResponse(AssignedTraining t) {
        return new TrainingModuleResponse(t.getId(), t.getTopic(), t.getNote(), t.getAssignedDate(), t.getStatus());
    }

    public StudentProfileResponse toProfileResponse(Student s) {
        Map<String, Integer> skills = getSkillMap(s.getId());
        List<SkillVectorItemResponse> matrix = skills.entrySet().stream()
                .map(e -> new SkillVectorItemResponse(e.getKey(), e.getValue(), SkillNameNormalizer.tierForScore(e.getValue())))
                .toList();
        return new StudentProfileResponse(
                s.getId(),
                s.getUser().getId(),
                s.getUser().getFullName(),
                s.getUser().getEmail(),
                s.getCollegeName(),
                s.getDepartment(),
                s.getRollNumber(),
                s.getAcademicYear(),
                s.getCgpa(),
                s.getPhone(),
                s.getBio(),
                s.getResumeFileName(),
                s.getGithubUrl(),
                s.getGithubRepoUrl(),
                s.getLeetcodeUrl(),
                s.getHackerrankUrl(),
                s.getLinkedinUrl(),
                s.getViolationsCount(),
                s.isBanned(),
                s.getBanStatus(),
                s.isDemo(),
                s.getUser().getAvatarUrl(),
                skills,
                matrix,
                certificateService.listForStudent(s.getId()),
                listTrainings(s.getId())
        );
    }
}
