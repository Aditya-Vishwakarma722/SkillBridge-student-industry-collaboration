package com.skillbridge.backend.common.exception;

import org.springframework.http.HttpStatus;

public class BusinessRuleException extends SkillBridgeException {
    public BusinessRuleException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
