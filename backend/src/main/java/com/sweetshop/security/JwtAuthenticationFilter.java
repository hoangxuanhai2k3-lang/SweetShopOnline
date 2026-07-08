package com.sweetshop.security;

import com.sweetshop.entity.User;
import com.sweetshop.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter
                extends OncePerRequestFilter {

        private final JwtService jwtService;
        private final UserRepository userRepository;

        public JwtAuthenticationFilter(
                        JwtService jwtService,
                        UserRepository userRepository) {

                this.jwtService = jwtService;
                this.userRepository = userRepository;
        }

        @Override
        protected void doFilterInternal(
                        HttpServletRequest request,
                        HttpServletResponse response,
                        FilterChain filterChain)
                        throws ServletException, IOException {

                String path = request.getServletPath();
                String method = request.getMethod();

                /*
                 * Các API công khai hoặc API không cần JWT
                 * sẽ được bỏ qua để tránh lỗi 401.
                 */
                if (isPublicRequest(method, path)) {
                        filterChain.doFilter(request, response);
                        return;
                }

                String authorizationHeader = request.getHeader("Authorization");

                /*
                 * Không có token thì cho request đi tiếp.
                 * Nếu API yêu cầu đăng nhập, SecurityConfig
                 * sẽ tự trả 401.
                 */
                if (authorizationHeader == null
                                || !authorizationHeader.startsWith("Bearer ")) {

                        filterChain.doFilter(request, response);
                        return;
                }

                String token = authorizationHeader
                                .substring(7)
                                .trim();

                try {
                        String email = jwtService.extractEmail(token);

                        User user = userRepository
                                        .findByEmail(email)
                                        .orElse(null);

                        if (user == null) {
                                filterChain.doFilter(request, response);
                                return;
                        }

                        boolean tokenValid = jwtService.isTokenValid(
                                        token,
                                        user.getEmail());

                        boolean userEnabled = Boolean.TRUE.equals(
                                        user.getEnabled());

                        if (tokenValid
                                        && userEnabled
                                        && SecurityContextHolder
                                                        .getContext()
                                                        .getAuthentication() == null) {

                                String roleName = user.getRole()
                                                .getName();

                                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(
                                                "ROLE_" + roleName);

                                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                                user.getEmail(),
                                                null,
                                                Collections.singletonList(
                                                                authority));

                                SecurityContextHolder
                                                .getContext()
                                                .setAuthentication(
                                                                authentication);
                        }

                } catch (Exception exception) {
                        /*
                         * Token lỗi thì không set authentication.
                         * SecurityConfig sẽ xử lý 401 nếu API đó cần đăng nhập.
                         */
                        SecurityContextHolder.clearContext();
                }

                filterChain.doFilter(request, response);
        }

        private boolean isPublicRequest(
                        String method,
                        String path) {

                /*
                 * CORS preflight.
                 */
                if ("OPTIONS".equalsIgnoreCase(method)) {
                        return true;
                }

                /*
                 * Auth public.
                 */
                if (path.startsWith("/api/auth/")) {
                        return true;
                }

                /*
                 * Cho xem ảnh đã upload.
                 */
                if (path.startsWith("/uploads/")) {
                        return true;
                }

                /*
                 * Upload ảnh.
                 * Tạm bỏ qua JWT để fix lỗi 401 upload ảnh.
                 */
                if ("POST".equalsIgnoreCase(method)
                                && (path.equals("/api/uploads")
                                                || path.startsWith("/api/uploads/"))) {

                        return true;
                }

                /*
                 * Xem sản phẩm public.
                 */
                if ("GET".equalsIgnoreCase(method)
                                && path.startsWith("/api/products")) {

                        return true;
                }

                /*
                 * Xem danh mục public.
                 */
                if ("GET".equalsIgnoreCase(method)
                                && path.startsWith("/api/categories")) {

                        return true;
                }

                /*
                 * Khách gửi liên hệ public.
                 */
                if ("POST".equalsIgnoreCase(method)
                                && path.equals("/api/contacts")) {

                        return true;
                }

                /*
                 * VNPAY callback public.
                 */
                if ("GET".equalsIgnoreCase(method)
                                && (path.equals("/api/payments/vnpay/return")
                                                || path.equals("/api/payments/vnpay/ipn"))) {

                        return true;
                }

                return false;
        }
}