package com.skillbridge.backend.auth.dto.response;

import com.skillbridge.backend.security.UserRole;

public record UserSummaryResponse(
        String userId,
        String actorId,
        String name,
        String email,
        UserRole role,
        String contextLabel,
        String avatarUrl
) {
}
