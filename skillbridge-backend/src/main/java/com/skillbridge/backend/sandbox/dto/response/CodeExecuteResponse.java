package com.skillbridge.backend.sandbox.dto.response;

public record CodeExecuteResponse(
        boolean ok,
        int statusId,
        String statusDescription,
        String stdout,
        String stderr,
        String compileOutput,
        long timeMs,
        String engine,
        String fallbackReason
) {
}
