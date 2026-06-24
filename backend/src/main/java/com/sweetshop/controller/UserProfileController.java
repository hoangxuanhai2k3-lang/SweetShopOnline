
package com.sweetshop.controller;

import com.sweetshop.dto.ChangePasswordRequest;
import com.sweetshop.dto.UpdateProfileRequest;
import com.sweetshop.dto.UserProfileResponse;
import com.sweetshop.service.UserProfileService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/users/profile")
@CrossOrigin(origins = "http://localhost:5173")
public class UserProfileController {

    private final UserProfileService userProfileService;

    public UserProfileController(
            UserProfileService userProfileService) {

        this.userProfileService = userProfileService;
    }

    /*
     * Lấy thông tin tài khoản.
     */
    @GetMapping
    public ResponseEntity<UserProfileResponse> getMyProfile(
            Authentication authentication) {

        UserProfileResponse response = userProfileService.getMyProfile(
                authentication.getName());

        return ResponseEntity.ok(response);
    }

    /*
     * Cập nhật thông tin tài khoản.
     */
    @PutMapping
    public ResponseEntity<UserProfileResponse> updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {

        UserProfileResponse response = userProfileService.updateMyProfile(
                authentication.getName(),
                request);

        return ResponseEntity.ok(response);
    }

    /*
     * Đổi mật khẩu.
     */
    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {

        userProfileService.changePassword(
                authentication.getName(),
                request);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Đổi mật khẩu thành công"));
    }
}
