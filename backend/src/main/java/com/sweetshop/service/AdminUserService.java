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
     * Admin xem toàn bộ tài khoản chưa bị xóa.
     */
    public List<AdminUserResponse> getAllUsers() {

        return userRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(user -> !Boolean.TRUE.equals(user.getDeleted()))
                .map(this::toResponse)
                .toList();
    }

    /*
     * Admin xem chi tiết một tài khoản.
     */
    public AdminUserResponse getUserById(
            Long userId) {

        User user = findUserById(userId);

        if (Boolean.TRUE.equals(user.getDeleted())) {
            throw new RuntimeException("Tài khoản này đã bị xóa");
        }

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

        if (Boolean.TRUE.equals(user.getDeleted())) {
            throw new RuntimeException("Tài khoản này đã bị xóa");
        }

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

    /*
     * Admin xóa mềm tài khoản người dùng.
     */
    @Transactional
    public void deleteUser(Long userId) {

        User user = findUserById(userId);

        String roleName = user.getRole() == null
                ? ""
                : user.getRole().getName();

        /*
         * Không cho xóa tài khoản quản trị viên.
         */
        if ("ADMIN".equalsIgnoreCase(roleName)) {
            throw new RuntimeException(
                    "Không thể xóa tài khoản quản trị viên");
        }

        /*
         * Xóa mềm:
         * - deleted = true để ẩn khỏi danh sách
         * - enabled = false để tài khoản không đăng nhập được nữa
         */
        user.setDeleted(true);
        user.setEnabled(false);

        userRepository.save(user);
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