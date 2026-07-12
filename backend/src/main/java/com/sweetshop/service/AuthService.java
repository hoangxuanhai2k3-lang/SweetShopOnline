package com.sweetshop.service;

import com.sweetshop.dto.AuthResponse;
import com.sweetshop.dto.LoginRequest;
import com.sweetshop.dto.LoginResponse;
import com.sweetshop.dto.RegisterRequest;
import com.sweetshop.entity.Role;
import com.sweetshop.entity.User;
import com.sweetshop.repository.RoleRepository;
import com.sweetshop.repository.UserRepository;
import com.sweetshop.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /*
     * Đăng ký tài khoản khách hàng.
     */
    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException(
                    "Email này đã được sử dụng");
        }

        Role customerRole = roleRepository
                .findByName("CUSTOMER")
                .orElseThrow(() -> new RuntimeException(
                        "Chưa có quyền CUSTOMER trong hệ thống"));

        User user = new User();

        user.setFullName(
                request.getFullName().trim());

        user.setEmail(email);

        user.setPassword(
                passwordEncoder.encode(
                        request.getPassword()));

        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setEnabled(true);
        user.setDeleted(false);
        user.setRole(customerRole);

        User savedUser = userRepository.save(user);

        return new AuthResponse(
                "Đăng ký tài khoản thành công",
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole().getName());
    }

    /*
     * Đăng nhập.
     */
    public LoginResponse login(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "Email hoặc mật khẩu không đúng"));

        /*
         * Không cho tài khoản đã xóa mềm đăng nhập.
         */
        if (Boolean.TRUE.equals(user.getDeleted())) {
            throw new RuntimeException(
                    "Tài khoản này đã bị xóa và không thể đăng nhập");
        }

        /*
         * Không cho tài khoản bị khóa đăng nhập.
         */
        if (!Boolean.TRUE.equals(user.getEnabled())) {
            throw new RuntimeException(
                    "Tài khoản đã bị khóa");
        }

        boolean passwordMatches = passwordEncoder.matches(
                request.getPassword(),
                user.getPassword());

        if (!passwordMatches) {
            throw new RuntimeException(
                    "Email hoặc mật khẩu không đúng");
        }

        String token = jwtService.generateToken(user);

        return new LoginResponse(
                "Đăng nhập thành công",
                token,
                "Bearer",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().getName());
    }
}