package com.sweetshop.service;

import com.sweetshop.dto.AdminUserResponse;
import com.sweetshop.dto.UpdateUserStatusRequest;
import com.sweetshop.entity.User;
import com.sweetshop.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminUserService {

    private final UserRepository userRepository;

    public AdminUserService(
            UserRepository userRepository) {

        this.userRepository = userRepository;
    }

    /*
     * Admin xem toàn bộ tài khoản.
     */
    public List<AdminUserResponse> getAllUsers() {

        return userRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /*
     * Admin xem chi tiết một tài khoản.
     */
    public AdminUserResponse getUserById(
            Long userId) {

        User user = findUserById(userId);

        return toResponse(user);
    }

    /*
     * Admin khóa hoặc mở khóa tài khoản.
     */
    @Transactional
    public AdminUserResponse updateUserStatus(
            String adminEmail,
            Long userId,
            UpdateUserStatusRequest request) {

        User user = findUserById(userId);

        /*
         * Không cho Admin tự khóa tài khoản đang đăng nhập.
         */
        if (user.getEmail()
                .equalsIgnoreCase(adminEmail)
                && Boolean.FALSE.equals(
                        request.getEnabled())) {

            throw new RuntimeException(
                    "Bạn không thể tự khóa tài khoản của mình");
        }

        user.setEnabled(request.getEnabled());

        User savedUser = userRepository.save(user);

        return toResponse(savedUser);
    }

    private User findUserById(
            Long userId) {

        return userRepository
                .findById(userId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy tài khoản"));
    }

    private AdminUserResponse toResponse(
            User user) {

        String roleName = user.getRole() == null
                ? ""
                : user.getRole().getName();

        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                roleName,
                user.getEnabled(),
                user.getCreatedAt());
    }
}