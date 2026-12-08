package com.skillbridge.backend.activity.service;

import com.skillbridge.backend.activity.client.ExternalPlatformSyncClient;
import com.skillbridge.backend.activity.dto.request.PlatformSyncRequest;
import com.skillbridge.backend.activity.dto.request.PlatformSyncRequest.PlatformEntryInput;
import com.skillbridge.backend.activity.dto.response.CustomPlatformEntryDto;
import com.skillbridge.backend.activity.dto.response.CustomPlatformEntryDto.DetailItem;
import com.skillbridge.backend.activity.dto.response.PlatformMetricsResponse;
import com.skillbridge.backend.activity.entity.ConnectedPlatform;
import com.skillbridge.backend.activity.entity.PlatformMetricsSnapshot;
import com.skillbridge.backend.activity.repository.ConnectedPlatformRepository;
import com.skillbridge.backend.activity.repository.PlatformMetricsSnapshotRepository;
import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import com.skillbridge.backend.student.service.StudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class PlatformSyncService {

    private static final String PLATFORM_SKILL_NAME = "Platform Activities";

    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final ConnectedPlatformRepository connectedPlatformRepository;
    private final PlatformMetricsSnapshotRepository snapshotRepository;
    private final ExternalPlatformSyncClient syncClient;
    private final ObjectMapper objectMapper;

    public PlatformSyncService(StudentRepository studentRepository,
                               StudentService studentService,
                               ConnectedPlatformRepository connectedPlatformRepository,
                               PlatformMetricsSnapshotRepository snapshotRepository,
                               ExternalPlatformSyncClient syncClient,
                               ObjectMapper objectMapper) {
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.connectedPlatformRepository = connectedPlatformRepository;
        this.snapshotRepository = snapshotRepository;
        this.syncClient = syncClient;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public PlatformMetricsResponse getMetrics(String studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        PlatformMetricsSnapshot snapshot = snapshotRepository.findByStudentId(studentId).orElse(null);
        if (snapshot == null) {
            return syncAndPersist(student, new PlatformSyncRequest(
                    student.getGithubUrl(),
                    student.getGithubRepoUrl(),
                    student.getLeetcodeUrl(),
                    student.getHackerrankUrl(),
                    null
            ));
        }

        List<CustomPlatformEntryDto> platforms = connectedPlatformRepository
                .findByStudentIdOrderByCreatedAtAsc(studentId)
                .stream()
                .map(cp -> new CustomPlatformEntryDto(
                        cp.getId(),
                        cp.getPlatformName(),
                        cp.getProfileUrl(),
                        cp.getUsername(),
                        cp.getScore(),
                        readDetails(cp.getDetailsJson())
                ))
                .toList();

        String lastSynced = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US)
                .withZone(ZoneId.systemDefault())
                .format(snapshot.getLastSyncedAt());

        return new PlatformMetricsResponse(
                snapshot.getTotalScore(),
                lastSynced,
                readMap(snapshot.getGithubJson()),
                readMap(snapshot.getLeetcodeJson()),
                readMap(snapshot.getHackerrankJson()),
                platforms
        );
    }

    @Transactional
    public PlatformMetricsResponse syncPlatforms(String studentId, PlatformSyncRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        String gh = request.githubUrl() != null && !request.githubUrl().isBlank()
                ? request.githubUrl().trim()
                : student.getGithubUrl();
        if (gh == null || gh.isBlank()) {
            throw new BusinessRuleException("GitHub profile link is required.");
        }
        if (!gh.startsWith("http://") && !gh.startsWith("https://")) {
            gh = "https://github.com/" + gh.replaceFirst("^@", "");
        }

        String repo = request.githubRepo() != null ? request.githubRepo().trim() : student.getGithubRepoUrl();
        String lc = request.leetcodeUrl() != null && !request.leetcodeUrl().isBlank()
                ? normalizePlatformUrl(request.leetcodeUrl().trim(), "https://leetcode.com/u/")
                : student.getLeetcodeUrl();
        String hr = request.hackerrankUrl() != null && !request.hackerrankUrl().isBlank()
                ? normalizePlatformUrl(request.hackerrankUrl().trim(), "https://hackerrank.com/profile/")
                : student.getHackerrankUrl();

        List<PlatformEntryInput> inputs = request.platforms();
        if (inputs != null) {
            for (PlatformEntryInput entry : inputs) {
                if (entry == null || entry.name() == null) continue;
                String lower = entry.name().trim().toLowerCase(Locale.ROOT);
                if ("leetcode".equals(lower) && entry.url() != null && !entry.url().isBlank()) {
                    lc = entry.url().trim();
                } else if ("hackerrank".equals(lower) && entry.url() != null && !entry.url().isBlank()) {
                    hr = entry.url().trim();
                }
            }
        }

        return syncAndPersist(student, new PlatformSyncRequest(gh, repo, lc, hr, inputs));
    }

    private PlatformMetricsResponse syncAndPersist(Student student, PlatformSyncRequest resolvedReq) {
        PlatformMetricsResponse metrics = syncClient.computeMetrics(
                resolvedReq.githubUrl(),
                resolvedReq.githubRepo(),
                resolvedReq.leetcodeUrl(),
                resolvedReq.hackerrankUrl(),
                resolvedReq.platforms()
        );

        student.setGithubUrl(resolvedReq.githubUrl());
        student.setGithubRepoUrl(resolvedReq.githubRepo());
        student.setLeetcodeUrl(resolvedReq.leetcodeUrl());
        student.setHackerrankUrl(resolvedReq.hackerrankUrl());
        studentRepository.save(student);

        connectedPlatformRepository.deleteByStudentId(student.getId());
        for (CustomPlatformEntryDto dto : metrics.platforms()) {
            ConnectedPlatform cp = new ConnectedPlatform();
            cp.setId("cp_" + UUID.randomUUID().toString().substring(0, 8));
            cp.setStudentId(student.getId());
            cp.setPlatformName(dto.name());
            cp.setProfileUrl(dto.url() != null ? dto.url() : "");
            cp.setUsername(dto.username());
            cp.setScore(dto.score());
            cp.setDetailsJson(writeJson(dto.details()));
            connectedPlatformRepository.save(cp);
        }

        PlatformMetricsSnapshot snapshot = snapshotRepository.findByStudentId(student.getId())
                .orElseGet(() -> {
                    PlatformMetricsSnapshot s = new PlatformMetricsSnapshot();
                    s.setId("pm_" + UUID.randomUUID().toString().substring(0, 8));
                    s.setStudentId(student.getId());
                    return s;
                });
        snapshot.setTotalScore(metrics.totalScore());
        snapshot.setGithubJson(writeJson(metrics.github()));
        snapshot.setLeetcodeJson(writeJson(metrics.leetcode()));
        snapshot.setHackerrankJson(writeJson(metrics.hackerrank()));
        snapshot.setLastSyncedAt(Instant.now());
        snapshotRepository.save(snapshot);

        studentService.setSkillScore(student.getId(), PLATFORM_SKILL_NAME, metrics.totalScore());
        return metrics;
    }

    private String normalizePlatformUrl(String raw, String prefix) {
        if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
        return prefix + raw.replaceFirst("^@", "");
    }

    private String writeJson(Object value) {
        return objectMapper.writeValueAsString(value);
    }

    private Map<String, Object> readMap(String json) {
        if (json == null || json.isBlank()) return Map.of();
        return objectMapper.readValue(json, new TypeReference<>() {
        });
    }

    private List<DetailItem> readDetails(String json) {
        if (json == null || json.isBlank()) return List.of();
        return objectMapper.readValue(json, new TypeReference<>() {
        });
    }
}
