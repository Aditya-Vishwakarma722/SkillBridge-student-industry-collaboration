package com.skillbridge.backend.auth.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterStudentRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 3) String password,
        @Email String collegeEmail,
        String college,
        String department,
        String year,
        @NotBlank String rollNumber,
        @NotBlank String verificationCode
) {
}
