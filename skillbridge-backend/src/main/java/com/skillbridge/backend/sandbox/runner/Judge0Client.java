package com.skillbridge.backend.sandbox.runner;

import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.sandbox.dto.response.CodeExecuteResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
public class Judge0Client {

    public static final Map<String, Integer> LANGUAGE_IDS = Map.of(
            "c", 50,
            "cpp", 54,
            "java", 62,
            "python", 71,
            "javascript", 102
    );

    private final RestClient restClient;
    private final String judge0Url;

    public Judge0Client(@Qualifier("judge0RestClient") RestClient restClient,
                        @Value("${skillbridge.sandbox.judge0-url:https://ce.judge0.com/submissions?base64_encoded=false&wait=true}") String judge0Url) {
        this.restClient = restClient;
        this.judge0Url = judge0Url;
    }

    @SuppressWarnings("unchecked")
    public CodeExecuteResponse execute(String language, String sourceCode, String stdin) {
        String lang = language == null ? "" : language.trim().toLowerCase();
        Integer langId = LANGUAGE_IDS.get(lang);
        if (langId == null) {
            throw new BusinessRuleException("Unsupported language: " + language);
        }

        long t0 = System.currentTimeMillis();
        Map<String, Object> body = Map.of(
                "language_id", langId,
                "source_code", sourceCode,
                "stdin", stdin != null ? stdin : "",
                "cpu_time_limit", 5,
                "wall_time_limit", 10
        );

        Map<String, Object> resp = restClient.post()
                .uri(judge0Url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(Map.class);

        if (resp == null) {
            throw new IllegalStateException("Empty response from Judge0 CE");
        }

        Map<String, Object> statusObj = resp.get("status") instanceof Map<?, ?> m
                ? (Map<String, Object>) m
                : Map.of();
        int statusId = statusObj.get("id") instanceof Number n ? n.intValue() : 0;
        String statusDesc = statusObj.get("description") != null ? statusObj.get("description").toString() : "Unknown";
        String stdout = resp.get("stdout") != null ? resp.get("stdout").toString() : "";
        String stderr = resp.get("stderr") != null ? resp.get("stderr").toString()
                : (resp.get("message") != null ? resp.get("message").toString() : "");
        String compileOutput = resp.get("compile_output") != null ? resp.get("compile_output").toString() : "";

        long timeMs = System.currentTimeMillis() - t0;
        if (resp.get("time") != null) {
            try {
                timeMs = Math.round(Double.parseDouble(resp.get("time").toString()) * 1000.0);
            } catch (NumberFormatException ignored) {
            }
        }

        return new CodeExecuteResponse(
                statusId == 3,
                statusId,
                statusDesc,
                stdout,
                stderr,
                compileOutput,
                timeMs,
                "Judge0 CE API",
                null
        );
    }
}
