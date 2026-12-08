package com.skillbridge.backend.assessment.service;

import com.skillbridge.backend.assessment.entity.AssessmentSession;
import com.skillbridge.backend.assessment.repository.AssessmentSessionRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
public class AssessmentTimeoutScheduler {

    private final AssessmentSessionRepository sessionRepository;

    public AssessmentTimeoutScheduler(AssessmentSessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void expireTimedOutSessions() {
        List<AssessmentSession> expired = sessionRepository.findByStatusAndExpiresAtBefore("ACTIVE", Instant.now());
        if (expired.isEmpty()) return;
        for (AssessmentSession s : expired) {
            s.setStatus("EXPIRED");
        }
        sessionRepository.saveAll(expired);
    }
}
