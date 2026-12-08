package com.skillbridge.backend.common.exception;

import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

public class SkillGapException extends SkillBridgeException {
    private final int matchPercentage;
    private final List<Map<String, Object>> gaps;

    public SkillGapException(String message, int matchPercentage, List<Map<String, Object>> gaps) {
        super(HttpStatus.UNPROCESSABLE_CONTENT, message);
        this.matchPercentage = matchPercentage;
        this.gaps = gaps;
    }

    public int getMatchPercentage() {
        return matchPercentage;
    }

    public List<Map<String, Object>> getGaps() {
        return gaps;
    }
}
