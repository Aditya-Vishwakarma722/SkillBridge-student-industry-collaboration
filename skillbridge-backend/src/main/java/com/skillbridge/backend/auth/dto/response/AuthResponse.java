package com.skillbridge.backend.auth.dto.response;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        UserSummaryResponse user
) {
}
