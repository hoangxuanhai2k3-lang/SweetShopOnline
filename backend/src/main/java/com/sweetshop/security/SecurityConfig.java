package com.sweetshop.security;

import java.io.IOException;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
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

        /*
         * Bỏ hẳn API upload ảnh ra khỏi Spring Security.
         * Mục đích: fix dứt điểm lỗi POST /api/uploads bị 401.
         *
         * Chỉ dùng cho môi trường học/demo local.
         */
        @Bean
        public WebSecurityCustomizer webSecurityCustomizer() {

                return web -> web.ignoring()

                                /*
                                 * API upload ảnh sản phẩm.
                                 */
                                .requestMatchers(
                                                HttpMethod.POST,
                                                "/api/uploads",
                                                "/api/uploads/**")

                                /*
                                 * Đường dẫn xem ảnh đã upload.
                                 */
                                .requestMatchers(
                                                HttpMethod.GET,
                                                "/uploads/**");
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http
                                /*
                                 * API dùng JWT nên không dùng CSRF.
                                 */
                                .csrf(csrf -> csrf.disable())

                                /*
                                 * Dùng cấu hình CORS trong WebConfig.
                                 */
                                .cors(cors -> {
                                })

                                /*
                                 * Không lưu session.
                                 */
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(
                                                                SessionCreationPolicy.STATELESS))

                                .authorizeHttpRequests(auth -> auth

                                                /*
                                                 * CORS preflight.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.OPTIONS,
                                                                "/**")
                                                .permitAll()

                                                /*
                                                 * Đăng ký, đăng nhập.
                                                 */
                                                .requestMatchers("/api/auth/**")
                                                .permitAll()

                                                /*
                                                 * Cho phép xem ảnh.
                                                 */
                                                .requestMatchers("/uploads/**")
                                                .permitAll()

                                                /*
                                                 * Cho upload ảnh.
                                                 * Dòng này vẫn để thêm cho rõ,
                                                 * nhưng thực tế đã được bỏ qua ở WebSecurityCustomizer.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/uploads",
                                                                "/api/uploads/**")
                                                .permitAll()

                                                /*
                                                 * Khách xem sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/products/**")
                                                .permitAll()

                                                /*
                                                 * Khách xem danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/categories/**")
                                                .permitAll()

                                                /*
                                                 * Khách gửi liên hệ.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/contacts")
                                                .permitAll()

                                                /*
                                                 * VNPAY callback.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/payments/vnpay/return",
                                                                "/api/payments/vnpay/ipn")
                                                .permitAll()

                                                /*
                                                 * Toàn bộ API admin.
                                                 */
                                                .requestMatchers("/api/admin/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Thêm sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/products/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Sửa sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.PUT,
                                                                "/api/products/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Xóa hoặc ẩn sản phẩm.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.DELETE,
                                                                "/api/products/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Thêm danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/categories/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Sửa danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.PUT,
                                                                "/api/categories/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Xóa hoặc ẩn danh mục.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.DELETE,
                                                                "/api/categories/**")
                                                .hasRole("ADMIN")

                                                /*
                                                 * Giỏ hàng yêu cầu đăng nhập.
                                                 */
                                                .requestMatchers("/api/cart/**")
                                                .authenticated()

                                                /*
                                                 * Đơn hàng yêu cầu đăng nhập.
                                                 */
                                                .requestMatchers("/api/orders/**")
                                                .authenticated()

                                                /*
                                                 * Tạo URL thanh toán VNPAY yêu cầu đăng nhập.
                                                 */
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/payments/vnpay/create/**")
                                                .authenticated()

                                                /*
                                                 * Còn lại yêu cầu đăng nhập.
                                                 */
                                                .anyRequest()
                                                .authenticated())

                                /*
                                 * Xử lý lỗi xác thực và phân quyền.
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
                                 * JWT filter.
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