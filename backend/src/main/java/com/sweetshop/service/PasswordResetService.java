package com.sweetshop.service;

import com.sweetshop.dto.ForgotPasswordRequest;
import com.sweetshop.dto.ResetPasswordOtpRequest;
import com.sweetshop.entity.User;
import com.sweetshop.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final Map<String, ResetOtpData> otpStore = new ConcurrentHashMap<>();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    public void sendResetOtp(ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        /*
         * Không báo email có tồn tại hay không để an toàn hơn.
         */
        if (user == null) {
            return;
        }

        String otp = generateOtp();

        ResetOtpData otpData = new ResetOtpData(
                otp,
                LocalDateTime.now().plusMinutes(10));

        otpStore.put(email, otpData);

        emailService.sendPasswordResetOtpEmail(
                user.getEmail(),
                otp);
    }

    @Transactional
    public void resetPasswordWithOtp(ResetPasswordOtpRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        String otp = request.getOtp().trim();

        ResetOtpData otpData = otpStore.get(email);

        if (otpData == null) {
            throw new RuntimeException("Mã OTP không hợp lệ hoặc chưa được gửi.");
        }

        if (otpData.expiresAt().isBefore(LocalDateTime.now())) {
            otpStore.remove(email);
            throw new RuntimeException("Mã OTP đã hết hạn. Vui lòng yêu cầu lại.");
        }

        if (!otpData.otp().equals(otp)) {
            throw new RuntimeException("Mã OTP không chính xác.");
        }

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy tài khoản"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));

        userRepository.save(user);

        otpStore.remove(email);
    }

    private String generateOtp() {
        int number = new Random().nextInt(900000) + 100000;
        return String.valueOf(number);
    }

    private record ResetOtpData(
            String otp,
            LocalDateTime expiresAt) {
    }
}