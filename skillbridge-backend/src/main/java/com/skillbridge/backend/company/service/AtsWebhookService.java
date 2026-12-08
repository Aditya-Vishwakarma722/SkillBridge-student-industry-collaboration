package com.skillbridge.backend.company.service;

import com.skillbridge.backend.company.entity.CompanyAtsSettings;
import com.skillbridge.backend.company.repository.CompanyAtsSettingsRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AtsWebhookService {

    private static final Logger log = LoggerFactory.getLogger(AtsWebhookService.class);

    private final CompanyAtsSettingsRepository atsSettingsRepository;
    private final RestClient webhookRestClient;

    public AtsWebhookService(CompanyAtsSettingsRepository atsSettingsRepository,
                             @Qualifier("webhookRestClient") RestClient webhookRestClient) {
        this.atsSettingsRepository = atsSettingsRepository;
        this.webhookRestClient = webhookRestClient;
    }

    @Async
    public void dispatchApplicationEvent(String companyId,
                                         String eventType,
                                         String applicationId,
                                         String studentId,
                                         String studentName,
                                         String opportunityTitle,
                                         int matchScore,
                                         Integer screeningScore,
                                         boolean resumeUnlocked) {
        CompanyAtsSettings settings = atsSettingsRepository.findById(companyId).orElse(null);
        if (settings == null || !settings.isWebhookActive()
                || settings.getWebhookUrl() == null || settings.getWebhookUrl().isBlank()) {
            return;
        }
        String url = settings.getWebhookUrl().trim();
        if (url.contains("example.com")) {
            log.debug("Skipping demo placeholder webhook URL {}", url);
            return;
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("event", eventType);
        payload.put("provider", settings.getAtsProvider());
        payload.put("applicationId", applicationId);
        payload.put("studentId", studentId);
        payload.put("studentName", studentName);
        payload.put("opportunityTitle", opportunityTitle);
        payload.put("matchScore", matchScore);
        payload.put("screeningScore", screeningScore);
        payload.put("resumeUnlocked", resumeUnlocked);
        payload.put("timestamp", Instant.now().toString());

        try {
            webhookRestClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("ATS webhook delivery failed for company {} -> {}: {}", companyId, url, ex.getMessage());
        }
    }
}
