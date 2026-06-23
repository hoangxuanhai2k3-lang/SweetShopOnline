package com.sweetshop.security;

import java.io.IOException;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                // API dùng JWT nên không sử dụng CSRF
                .csrf(csrf -> csrf.disable())

                // Sử dụng cấu hình CORS trong WebConfig
                .cors(cors -> {
                })

                // JWT không lưu session đăng nhập
                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth

                        // ================= CÔNG KHAI =================

                        // Đăng ký và đăng nhập
                        .requestMatchers("/api/auth/**")
                        .permitAll()

                        // Cho phép truy cập hình ảnh
                        .requestMatchers("/uploads/**")
                        .permitAll()

                        // Cho phép khách xem sản phẩm
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/products/**")
                        .permitAll()

                        // Cho phép khách xem danh mục
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/categories/**")
                        .permitAll()

                        // ================= ADMIN =================

                        // Tất cả API bắt đầu bằng /api/admin
                        // chỉ tài khoản ADMIN được truy cập
                        .requestMatchers("/api/admin/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được upload ảnh
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/uploads/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được thêm sản phẩm
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/products/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được sửa sản phẩm
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/products/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được xóa hoặc ẩn sản phẩm
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/products/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được thêm danh mục
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/categories/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được sửa danh mục
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/categories/**")
                        .hasRole("ADMIN")

                        // Chỉ ADMIN được xóa hoặc ẩn danh mục
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/categories/**")
                        .hasRole("ADMIN")

                        // ================= CUSTOMER ĐÃ ĐĂNG NHẬP =================

                        // API giỏ hàng phải đăng nhập
                        .requestMatchers("/api/cart/**")
                        .authenticated()

                        // API đặt hàng và lịch sử đơn hàng
                        // phải đăng nhập
                        .requestMatchers("/api/orders/**")
                        .authenticated()

                        // Những API còn lại đều phải đăng nhập
                        .anyRequest()
                        .authenticated())

                // Xử lý lỗi xác thực và phân quyền
                .exceptionHandling(exception -> exception

                        // Chưa đăng nhập hoặc token không hợp lệ
                        .authenticationEntryPoint(
                                (request,
                                        response,
                                        authException) -> writeJsonError(
                                                response,
                                                401,
                                                "Bạn chưa đăng nhập hoặc token không hợp lệ"))

                        // Đã đăng nhập nhưng không đủ quyền
                        .accessDeniedHandler(
                                (request,
                                        response,
                                        accessDeniedException) -> writeJsonError(
                                                response,
                                                403,
                                                "Bạn không có quyền thực hiện chức năng này")))

                // Đọc JWT trước filter đăng nhập mặc định
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private void writeJsonError(
            jakarta.servlet.http.HttpServletResponse response,
            int status,
            String message) throws IOException {

        response.setStatus(status);
        response.setCharacterEncoding("UTF-8");
        response.setContentType(
                MediaType.APPLICATION_JSON_VALUE);

        String json = "{\"status\":"
                + status
                + ",\"message\":\""
                + message
                + "\"}";

        response.getWriter().write(json);
    }
}