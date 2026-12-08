package com.skillbridge.backend.common.exception;

import org.springframework.http.HttpStatus;

public class ResourceNotFoundException extends SkillBridgeException {
    public ResourceNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }
}
