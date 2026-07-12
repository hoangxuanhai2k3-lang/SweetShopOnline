package com.sweetshop.controller;

import com.sweetshop.dto.AuthResponse;
import com.sweetshop.dto.ForgotPasswordRequest;
import com.sweetshop.dto.LoginRequest;
import com.sweetshop.dto.LoginResponse;
import com.sweetshop.dto.RegisterRequest;
import com.sweetshop.dto.ResetPasswordOtpRequest;
import com.sweetshop.service.AuthService;
import com.sweetshop.service.PasswordResetService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

        private final AuthService authService;
        private final PasswordResetService passwordResetService;

        public AuthController(
                        AuthService authService,
                        PasswordResetService passwordResetService) {

                this.authService = authService;
                this.passwordResetService = passwordResetService;
        }

        @PostMapping("/register")
        public ResponseEntity<?> register(
                        @Valid @RequestBody RegisterRequest request) {

                try {
                        AuthResponse response = authService.register(request);

                        return ResponseEntity
                                        .status(HttpStatus.CREATED)
                                        .body(response);

                } catch (RuntimeException exception) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(Map.of(
                                                        "message",
                                                        exception.getMessage()));
                }
        }

        @PostMapping("/login")
        public ResponseEntity<?> login(
                        @Valid @RequestBody LoginRequest request) {

                try {
                        LoginResponse response = authService.login(request);

                        return ResponseEntity.ok(response);

                } catch (RuntimeException exception) {
                        return ResponseEntity.ok(
                                        Map.of(
                                                        "success", false,
                                                        "message", exception.getMessage()));
                }
        }

        /*
         * Gửi mã OTP đặt lại mật khẩu về email khách hàng.
         */
        @PostMapping("/forgot-password")
        public ResponseEntity<?> forgotPassword(
                        @Valid @RequestBody ForgotPasswordRequest request) {

                passwordResetService.sendResetOtp(request);

                return ResponseEntity.ok(
                                Map.of(
                                                "message",
                                                "Nếu email tồn tại trong hệ thống, mã OTP đã được gửi."));
        }

        /*
         * Xác nhận OTP và đổi mật khẩu mới.
         */
        @PostMapping("/reset-password")
        public ResponseEntity<?> resetPassword(
                        @Valid @RequestBody ResetPasswordOtpRequest request) {

                passwordResetService.resetPasswordWithOtp(request);

                return ResponseEntity.ok(
                                Map.of(
                                                "message",
                                                "Đặt lại mật khẩu thành công."));
        }
}