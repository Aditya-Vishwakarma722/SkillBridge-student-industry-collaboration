package com.skillbridge.backend.auth.dto.request;

import com.skillbridge.backend.security.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password,
        UserRole role
) {
}
