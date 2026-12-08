package com.skillbridge.backend.activity.repository;

import com.skillbridge.backend.activity.entity.PlatformMetricsSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PlatformMetricsSnapshotRepository extends JpaRepository<PlatformMetricsSnapshot, String> {
    Optional<PlatformMetricsSnapshot> findByStudentId(String studentId);
}
