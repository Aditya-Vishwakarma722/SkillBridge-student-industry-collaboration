package com.skillbridge.backend.common.exception;

import org.springframework.http.HttpStatus;

public class UnauthorizedActionException extends SkillBridgeException {
    public UnauthorizedActionException(String message) {
        super(HttpStatus.FORBIDDEN, message);
    }
}
