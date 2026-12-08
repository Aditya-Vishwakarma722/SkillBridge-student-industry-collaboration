package com.skillbridge.backend.application.repository;

import com.skillbridge.backend.application.entity.ScreeningSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ScreeningSessionRepository extends JpaRepository<ScreeningSession, String> {
    Optional<ScreeningSession> findTopByApplicationIdOrderByStartedAtDesc(String applicationId);
}
