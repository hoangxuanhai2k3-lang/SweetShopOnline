package com.sweetshop.controller;

import com.sweetshop.dto.AdminUserResponse;
import com.sweetshop.dto.UpdateUserStatusRequest;
import com.sweetshop.service.AdminUserService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(
            AdminUserService adminUserService) {

        this.adminUserService = adminUserService;
    }

    /*
     * Xem toàn bộ tài khoản.
     */
    @GetMapping
    public ResponseEntity<List<AdminUserResponse>> getAllUsers() {

        return ResponseEntity.ok(
                adminUserService.getAllUsers());
    }

    /*
     * Xem chi tiết một tài khoản.
     */
    @GetMapping("/{userId}")
    public ResponseEntity<AdminUserResponse> getUserById(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                adminUserService.getUserById(userId));
    }

    /*
     * Khóa hoặc mở khóa tài khoản.
     */
    @PutMapping("/{userId}/status")
    public ResponseEntity<AdminUserResponse> updateUserStatus(
            Authentication authentication,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserStatusRequest request) {

        AdminUserResponse response = adminUserService.updateUserStatus(
                authentication.getName(),
                userId,
                request);

        return ResponseEntity.ok(response);
    }

    /*
     * Xóa người dùng.
     */
    @DeleteMapping("/{userId}")
    public ResponseEntity<String> deleteUser(
            @PathVariable Long userId) {

        adminUserService.deleteUser(userId);

        return ResponseEntity.ok("Xóa người dùng thành công");
    }
}