package com.skillbridge.backend.common.exception;

import com.skillbridge.backend.common.model.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(SkillGapException.class)
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleSkillGap(SkillGapException ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("matchPercentage", ex.getMatchPercentage());
        payload.put("gaps", ex.getGaps());
        return ResponseEntity.status(ex.getStatus()).body(ApiResponse.error(ex.getMessage(), payload));
    }

    @ExceptionHandler(AccountBannedException.class)
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleBanned(AccountBannedException ex) {
        Map<String, Object> payload = Map.of("isBanned", true, "violations", ex.getViolations(), "threshold", 10);
        return ResponseEntity.status(ex.getStatus()).body(ApiResponse.error(ex.getMessage(), payload));
    }

    @ExceptionHandler(SkillBridgeException.class)
    public ResponseEntity<ApiResponse<Void>> handleSkillBridge(SkillBridgeException ex) {
        return ResponseEntity.status(ex.getStatus()).body(ApiResponse.error(ex.getMessage(), null));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError err : ex.getBindingResult().getFieldErrors()) {
            errors.put(err.getField(), err.getDefaultMessage());
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("Validation failed", errors));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error("Access denied for your role.", null));
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuth(AuthenticationException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Authentication failed: " + ex.getMessage(), null));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Internal server error: " + ex.getMessage(), null));
    }
}
