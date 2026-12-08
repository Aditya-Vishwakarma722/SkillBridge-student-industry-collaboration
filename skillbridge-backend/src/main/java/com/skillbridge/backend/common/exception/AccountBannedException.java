package com.skillbridge.backend.common.exception;

import org.springframework.http.HttpStatus;

public class AccountBannedException extends SkillBridgeException {
    private final int violations;

    public AccountBannedException(String message, int violations) {
        super(HttpStatus.FORBIDDEN, message);
        this.violations = violations;
    }

    public int getViolations() {
        return violations;
    }
}
