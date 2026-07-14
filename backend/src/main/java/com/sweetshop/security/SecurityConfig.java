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

                System.out.println("===== SECURITY CONFIG LOADED =====");

                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http
                                /*
                                 * REST API sử dụng JWT nên không dùng CSRF.
                                 */
                                .csrf(csrf -> csrf.disable())

                                /*
                                 * Dùng cấu hình CORS đã khai báo trong WebConfig.
                                 */
                                .cors(cors -> {
                                })

                                /*
                                 * Không sử dụng session phía Server.
                                 */
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(
                                                                SessionCreationPolicy.STATELESS))

                                /*
                                 * Phân quyền cho các API.
                                 */
                                .authorizeHttpRequests(auth -> auth

                                                /*
                                                 * Cho phép CORS preflight.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.OPTIONS,
                                                                "/**")
                                                .permitAll()

                                                /*
                                                 * Cho phép khách hàng và admin gọi chatbot.
                                                 */
                                                /*
                                                 * Cho phép khách hàng và admin gọi chatbot.
                                                 */
                                                .requestMatchers("/api/chatbot/**")
                                                .permitAll()

                                                /*
                                                 * API đăng ký và đăng nhập.
                                                 */
                                                .requestMatchers("/api/auth/**")
                                                .permitAll()

                                                /*
                                                 * Cho phép trình duyệt xem ảnh đã upload.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/uploads/**")
                                                .permitAll()

                                                .requestMatchers(HttpMethod.POST, "/api/ckeditor/upload")
                                                .hasRole("ADMIN")
                                                /*
                                                 * Upload ảnh chỉ dành cho ADMIN.
                                                 *
                                                 * JwtAuthenticationFilter đang tạo quyền dạng:
                                                 * ROLE_ADMIN
                                                 *
                                                 * Vì vậy sử dụng hasRole("ADMIN").
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/uploads",
                                                                "/api/uploads/**")
                                                .hasRole("ADMIN")
                                                /*
                                                 * Cho phép trình duyệt lấy favicon và file devtools.
                                                 */
                                                .requestMatchers(
                                                                "/favicon.ico",
                                                                "/.well-known/**")
                                                .permitAll()

                                                .requestMatchers("/error")
                                                .permitAll()

                                                /*
                                                 * Khách hàng được xem sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/products",
                                                                "/api/products/**",
                                                                "/uploads/**")
                                                .permitAll()

                                                /*
                                                 * Khách hàng được xem danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/categories",
                                                                "/api/categories/**")
                                                .permitAll()

                                                /*
                                                 * Khách hàng gửi liên hệ.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/contacts")
                                                .permitAll()

                                                /*
                                                 * VNPAY gọi lại Backend.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/payments/vnpay/return",
                                                                "/api/payments/vnpay/ipn")
                                                .permitAll()

                                                /*
                                                 * Xóa người dùng chỉ dành cho ADMIN.
                                                 */
                                                .requestMatchers(HttpMethod.DELETE, "/api/admin/users/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Toàn bộ API quản trị.
                                                 */
                                                .requestMatchers("/api/admin/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Thêm sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/products",
                                                                "/api/products/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Cập nhật sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.PUT,
                                                                "/api/products",
                                                                "/api/products/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Xóa hoặc ẩn sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.DELETE,
                                                                "/api/products",
                                                                "/api/products/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Thêm danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/categories",
                                                                "/api/categories/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Cập nhật danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.PUT,
                                                                "/api/categories",
                                                                "/api/categories/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Xóa hoặc ẩn danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.DELETE,
                                                                "/api/categories",
                                                                "/api/categories/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Giỏ hàng cho phép đi vào Controller.
                                                 * Controller sẽ tự kiểm tra JWT token.
                                                 */
                                                .requestMatchers(
                                                                "/api/cart",
                                                                "/api/cart/**")
                                                .permitAll()
                                                /*
                                                 * Admin quản lý bài viết.
                                                 * Phải đặt trước rule public /api/posts/**
                                                 * để tránh /api/posts/admin bị public.
                                                 */
                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/posts/admin",
                                                                "/api/posts/admin/**")
                                                .hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.POST, "/api/posts")
                                                .hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.PUT, "/api/posts/**")
                                                .hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.DELETE, "/api/posts/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Khách hàng được xem bài viết đang hiển thị.
                                                 */
                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/posts",
                                                                "/api/posts/**")
                                                .permitAll()

                                                /*
                                                 * Đơn hàng yêu cầu đăng nhập.
                                                 */
                                                .requestMatchers("/api/orders/**")
                                                .authenticated()

                                                /*
                                                 * Tạo thanh toán VNPAY yêu cầu đăng nhập.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/payments/vnpay/create",
                                                                "/api/payments/vnpay/create/**")
                                                .authenticated()

                                                /*
                                                 * Các API còn lại đều phải đăng nhập.
                                                 */
                                                .anyRequest()
                                                .authenticated())

                                /*
                                 * Xử lý lỗi chưa đăng nhập và không đủ quyền.
                                 */
                                .exceptionHandling(exception -> exception

                                                .authenticationEntryPoint(
                                                                (request,
                                                                                response,
                                                                                authException) -> writeJsonError(
                                                                                                response,
                                                                                                401,
                                                                                                "Bạn chưa đăng nhập hoặc token không hợp lệ"))

                                                .accessDeniedHandler(
                                                                (request,
                                                                                response,
                                                                                accessDeniedException) -> writeJsonError(
                                                                                                response,
                                                                                                403,
                                                                                                "Bạn không có quyền thực hiện chức năng này")))

                                /*
                                 * JWT Filter phải chạy trước filter đăng nhập mặc định.
                                 */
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