package com.skillbridge.backend.student.controller;

import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.security.UserPrincipal;
import com.skillbridge.backend.student.dto.request.UpdateStudentProfileRequest;
import com.skillbridge.backend.student.dto.response.SkillVectorItemResponse;
import com.skillbridge.backend.student.dto.response.StudentProfileResponse;
import com.skillbridge.backend.student.dto.response.TrainingModuleResponse;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import com.skillbridge.backend.student.service.FileStorageService;
import com.skillbridge.backend.student.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private final StudentService studentService;
    private final StudentRepository studentRepository;
    private final FileStorageService fileStorageService;

    public StudentController(StudentService studentService,
                             StudentRepository studentRepository,
                             FileStorageService fileStorageService) {
        this.studentService = studentService;
        this.studentRepository = studentRepository;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> getMyProfile(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getProfile(principal.getActorId())));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateStudentProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated",
                studentService.updateProfile(principal.getActorId(), request)));
    }

    @GetMapping("/me/skills")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<SkillVectorItemResponse>>> getMySkillMatrix(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getSkillMatrix(principal.getActorId())));
    }

    @PostMapping(value = "/me/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file) {
        String fileName = studentService.uploadResume(principal.getActorId(), file);
        return ResponseEntity.ok(ApiResponse.ok("Resume uploaded", Map.of("resumeFileName", fileName)));
    }

    @GetMapping("/me/resume/download")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Resource> downloadMyResume(@AuthenticationPrincipal UserPrincipal principal) {
        Student student = studentRepository.findById(principal.getActorId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        if (student.getResumeStoragePath() == null || student.getResumeStoragePath().isBlank()) {
            throw new ResourceNotFoundException("No uploaded resume file found.");
        }
        Resource resource = fileStorageService.loadAsResource(student.getResumeStoragePath());
        String filename = student.getResumeFileName() != null ? student.getResumeFileName() : "resume.pdf";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    @GetMapping("/me/trainings")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<TrainingModuleResponse>>> listMyTrainings(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.listTrainings(principal.getActorId())));
    }

    @PatchMapping("/me/trainings/{trainingId}/complete")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<TrainingModuleResponse>> completeTraining(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String trainingId) {
        return ResponseEntity.ok(ApiResponse.ok("Training marked completed",
                studentService.completeTraining(principal.getActorId(), trainingId)));
    }

    @GetMapping("/{studentId}")
    @PreAuthorize("hasAnyRole('COMPANY', 'INSTITUTE')")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> getStudentProfile(@PathVariable String studentId) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getProfile(studentId)));
    }
}
