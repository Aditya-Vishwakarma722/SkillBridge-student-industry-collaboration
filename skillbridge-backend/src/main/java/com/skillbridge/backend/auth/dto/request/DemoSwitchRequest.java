package com.skillbridge.backend.auth.dto.request;

import com.skillbridge.backend.security.UserRole;
import jakarta.validation.constraints.NotNull;

public record DemoSwitchRequest(
        @NotNull UserRole role,
        String specificId
) {
}
