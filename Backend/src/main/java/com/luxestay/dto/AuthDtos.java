package com.luxestay.dto;

import com.luxestay.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
            String fullName,

            @NotBlank(message = "Email is required.")
            @Email(message = "Please enter a valid email address.")
            String email,

            @NotBlank(message = "Phone number is required.")
            @Size(min = 7, max = 30, message = "Enter a valid phone number.")
            String phone,

            @NotBlank(message = "Password is required.")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters.")
            String password,

            @NotBlank(message = "Please confirm your password.")
            String confirmPassword,

            @Size(max = 80)
            String city
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required.")
            @Email(message = "Please enter a valid email address.")
            String email,

            @NotBlank(message = "Password is required.")
            String password
    ) {}

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            String city,
            Role role,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            UserResponse user
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 120)
            String fullName,

            @NotBlank(message = "Phone number is required.")
            @Size(min = 7, max = 30)
            String phone,

            @Size(max = 80)
            String city
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required.")
            String currentPassword,

            @NotBlank(message = "New password is required.")
            @Size(min = 6, max = 100, message = "New password must be at least 6 characters.")
            String newPassword,

            @NotBlank(message = "Please confirm your new password.")
            String confirmPassword
    ) {}
}
