package com.luxestay.service;

import com.luxestay.dto.AuthDtos.*;
import com.luxestay.entity.User;
import com.luxestay.enums.Role;
import com.luxestay.exception.BadRequestException;
import com.luxestay.exception.ResourceNotFoundException;
import com.luxestay.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        return AuthService.toUserResponse(getByEmail(email));
    }

    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = getByEmail(email);
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone().trim());
        user.setCity(request.city() != null ? request.city().trim() : null);
        return AuthService.toUserResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = getByEmail(email);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BadRequestException("New password and confirmation do not match.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllCustomers(String search) {
        List<User> customers = userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER);
        if (search == null || search.isBlank()) {
            return customers.stream().map(AuthService::toUserResponse).toList();
        }
        String q = search.trim().toLowerCase();
        return customers.stream()
                .filter(u -> u.getFullName().toLowerCase().contains(q)
                        || u.getEmail().toLowerCase().contains(q)
                        || u.getPhone().toLowerCase().contains(q))
                .map(AuthService::toUserResponse)
                .toList();
    }
}
