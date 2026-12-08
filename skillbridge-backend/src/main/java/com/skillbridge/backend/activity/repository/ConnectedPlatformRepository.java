package com.skillbridge.backend.activity.repository;

import com.skillbridge.backend.activity.entity.ConnectedPlatform;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConnectedPlatformRepository extends JpaRepository<ConnectedPlatform, String> {
    List<ConnectedPlatform> findByStudentIdOrderByCreatedAtAsc(String studentId);
    void deleteByStudentId(String studentId);
}
