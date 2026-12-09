package com.skillbridge.backend.auth.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateStudentVerificationRequest(
        @NotBlank String fullName,
        @NotBlank String rollNumber,
        @NotBlank @Email String email,
        @NotBlank String branch,
        @Email String collegeEmail,
        String collegeName
) {
}
