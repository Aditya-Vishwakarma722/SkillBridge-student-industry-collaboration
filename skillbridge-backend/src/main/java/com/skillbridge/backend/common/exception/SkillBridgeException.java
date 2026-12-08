package com.skillbridge.backend.common.exception;

import org.springframework.http.HttpStatus;

public class SkillBridgeException extends RuntimeException {
    private final HttpStatus status;

    public SkillBridgeException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
