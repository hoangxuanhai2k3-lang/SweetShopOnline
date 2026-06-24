
package com.sweetshop.service;

import com.sweetshop.dto.ChangePasswordRequest;
import com.sweetshop.dto.UpdateProfileRequest;
import com.sweetshop.dto.UserProfileResponse;
import com.sweetshop.entity.User;
import com.sweetshop.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserProfileService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /*
     * Lấy thông tin tài khoản đang đăng nhập.
     */
    public UserProfileResponse getMyProfile(
            String email) {

        User user = findUserByEmail(email);

        return toResponse(user);
    }

    /*
     * Cập nhật thông tin tài khoản.
     */
    @Transactional
    public UserProfileResponse updateMyProfile(
            String email,
            UpdateProfileRequest request) {

        User user = findUserByEmail(email);

        user.setFullName(
                request.getFullName().trim());

        user.setPhone(
                normalizeOptionalValue(
                        request.getPhone()));

        user.setAddress(
                normalizeOptionalValue(
                        request.getAddress()));

        User savedUser = userRepository.save(user);

        return toResponse(savedUser);
    }

    /*
     * Đổi mật khẩu tài khoản đang đăng nhập.
     */
    @Transactional
    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        User user = findUserByEmail(email);

        /*
         * Kiểm tra mật khẩu hiện tại.
         */
        boolean currentPasswordCorrect = passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword());

        if (!currentPasswordCorrect) {
            throw new RuntimeException(
                    "Mật khẩu hiện tại không đúng");
        }

        /*
         * Kiểm tra xác nhận mật khẩu.
         */
        if (!request.getNewPassword().equals(
                request.getConfirmPassword())) {

            throw new RuntimeException(
                    "Xác nhận mật khẩu mới không khớp");
        }

        /*
         * Không cho mật khẩu mới giống mật khẩu cũ.
         */
        boolean sameAsCurrentPassword = passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword());

        if (sameAsCurrentPassword) {
            throw new RuntimeException(
                    "Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        /*
         * Mã hóa mật khẩu mới trước khi lưu.
         */
        user.setPassword(
                passwordEncoder.encode(
                        request.getNewPassword()));

        userRepository.save(user);
    }

    private User findUserByEmail(
            String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy tài khoản"));
    }

    private String normalizeOptionalValue(
            String value) {

        if (value == null) {
            return null;
        }

        String trimmedValue = value.trim();

        return trimmedValue.isEmpty()
                ? null
                : trimmedValue;
    }

    private UserProfileResponse toResponse(
            User user) {

        String roleName = user.getRole() == null
                ? ""
                : user.getRole().getName();

        return new UserProfileResponse(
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
