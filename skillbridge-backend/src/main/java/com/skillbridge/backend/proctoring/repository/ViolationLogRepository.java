package com.skillbridge.backend.proctoring.repository;

import com.skillbridge.backend.proctoring.entity.ViolationLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ViolationLogRepository extends JpaRepository<ViolationLog, String> {
    List<ViolationLog> findByStudentIdOrderByOccurredAtDesc(String studentId);
}
