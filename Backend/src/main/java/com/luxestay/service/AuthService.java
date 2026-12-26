package com.luxestay.service;

import com.luxestay.dto.AuthDtos.*;
import com.luxestay.entity.User;
import com.luxestay.enums.Role;
import com.luxestay.exception.BadRequestException;
import com.luxestay.exception.ConflictException;
import com.luxestay.exception.ForbiddenException;
import com.luxestay.exception.UnauthorizedException;
import com.luxestay.repository.UserRepository;
import com.luxestay.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match.");
        }
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(email)
                .phone(request.phone().trim())
                .city(request.city() != null ? request.city().trim() : null)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(Role.CUSTOMER)
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, "Bearer", toUserResponse(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse loginCustomer(LoginRequest request) {
        User user = authenticate(request);
        if (user.getRole() != Role.CUSTOMER) {
            throw new ForbiddenException("Please use the Admin Portal login for administrator accounts.");
        }
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", toUserResponse(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse loginAdmin(LoginRequest request) {
        User user = authenticate(request);
        if (user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Administrator privileges are required to access the Admin Portal.");
        }
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", toUserResponse(user));
    }

    private User authenticate(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password.");
        }
        return user;
    }

    public static UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getCity(),
                user.getRole(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
