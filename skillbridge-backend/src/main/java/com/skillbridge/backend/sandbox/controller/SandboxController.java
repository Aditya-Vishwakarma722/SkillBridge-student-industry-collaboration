package com.skillbridge.backend.sandbox.controller;

import com.skillbridge.backend.sandbox.dto.request.CodeExecuteRequest;
import com.skillbridge.backend.sandbox.dto.response.CodeExecuteResponse;
import com.skillbridge.backend.sandbox.runner.Judge0Client;
import com.skillbridge.backend.sandbox.service.SandboxExecutionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class SandboxController {

    private final SandboxExecutionService sandboxExecutionService;

    public SandboxController(SandboxExecutionService sandboxExecutionService) {
        this.sandboxExecutionService = sandboxExecutionService;
    }

    @GetMapping({"/api/health", "/api/v1/sandbox/health"})
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "ok",
                "service", "SkillBridge Code Execution Backend",
                "languages", List.copyOf(Judge0Client.LANGUAGE_IDS.keySet()),
                "primaryApi", "Judge0 CE"
        ));
    }

    @PostMapping({"/api/execute", "/api/v1/sandbox/execute"})
    public ResponseEntity<CodeExecuteResponse> execute(@Valid @RequestBody CodeExecuteRequest request) {
        return ResponseEntity.ok(sandboxExecutionService.executeRaw(request));
    }
}
