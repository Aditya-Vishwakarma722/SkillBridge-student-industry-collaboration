package com.skillbridge.backend.auth.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterInstituteRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 3) String password,
        String location,
        String website
) {
}
