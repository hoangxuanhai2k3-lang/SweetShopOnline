package com.sweetshop.security;

import com.sweetshop.entity.User;
import com.sweetshop.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

        private final JwtService jwtService;
        private final UserRepository userRepository;

        public JwtAuthenticationFilter(
                        JwtService jwtService,
                        UserRepository userRepository) {

                System.out.println("===== JWT AUTHENTICATION FILTER LOADED =====");

                this.jwtService = jwtService;
                this.userRepository = userRepository;
        }

        @Override
        protected void doFilterInternal(
                        HttpServletRequest request,
                        HttpServletResponse response,
                        FilterChain filterChain)
                        throws ServletException, IOException {

                String path = request.getRequestURI();
                String method = request.getMethod();

                if (isPublicRequest(method, path)) {
                        filterChain.doFilter(request, response);
                        return;
                }

                String authorizationHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

                System.out.println("===== JWT FILTER =====");
                System.out.println("Path: " + path);
                System.out.println("Method: " + method);
                System.out.println(
                                "Has Bearer: "
                                                + (authorizationHeader != null
                                                                && authorizationHeader.startsWith("Bearer ")));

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

                        if (email == null || email.isBlank()) {
                                filterChain.doFilter(request, response);
                                return;
                        }

                        User user = userRepository
                                        .findByEmail(email)
                                        .orElse(null);

                        if (user == null) {
                                System.out.println("User not found from token email.");
                                filterChain.doFilter(request, response);
                                return;
                        }

                        boolean tokenValid = jwtService.isTokenValid(
                                        token,
                                        user.getEmail());

                        boolean userEnabled = user.getEnabled() == null
                                        || Boolean.TRUE.equals(user.getEnabled());

                        String roleName = "CUSTOMER";

                        if (user.getRole() != null
                                        && user.getRole().getName() != null
                                        && !user.getRole().getName().isBlank()) {

                                roleName = user.getRole()
                                                .getName()
                                                .trim()
                                                .toUpperCase(Locale.ROOT);
                        }

                        System.out.println("Email from token: " + email);
                        System.out.println("Token valid: " + tokenValid);
                        System.out.println("User enabled: " + userEnabled);
                        System.out.println("Role: " + roleName);

                        boolean notAuthenticated = SecurityContextHolder
                                        .getContext()
                                        .getAuthentication() == null;

                        if (tokenValid && userEnabled && notAuthenticated) {
                                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(
                                                "ROLE_" + roleName);

                                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                                user.getEmail(),
                                                null,
                                                Collections.singletonList(authority));

                                authentication.setDetails(
                                                new WebAuthenticationDetailsSource()
                                                                .buildDetails(request));

                                SecurityContextHolder
                                                .getContext()
                                                .setAuthentication(authentication);

                                System.out.println(
                                                "Authentication set: "
                                                                + authority.getAuthority());
                        }

                } catch (Exception exception) {
                        SecurityContextHolder.clearContext();

                        System.err.println("===== JWT ERROR =====");
                        System.err.println("Path: " + path);
                        System.err.println("Method: " + method);
                        System.err.println(
                                        "Error type: "
                                                        + exception.getClass().getName());
                        System.err.println(
                                        "Error message: "
                                                        + exception.getMessage());

                        exception.printStackTrace();
                }

                filterChain.doFilter(request, response);
        }

        private boolean isPublicRequest(
                        String method,
                        String path) {

                if ("OPTIONS".equalsIgnoreCase(method)) {
                        return true;
                }

                if (path.startsWith("/api/auth/")) {
                        return true;
                }

                if (path.startsWith("/uploads/")) {
                        return true;
                }

                if ("GET".equalsIgnoreCase(method)
                                && path.startsWith("/api/products")) {

                        return true;
                }

                if ("GET".equalsIgnoreCase(method)
                                && path.startsWith("/api/categories")) {

                        return true;
                }

                if ("POST".equalsIgnoreCase(method)
                                && path.equals("/api/contacts")) {

                        return true;
                }

                if ("GET".equalsIgnoreCase(method)
                                && (path.equals("/api/payments/vnpay/return")
                                                || path.equals("/api/payments/vnpay/ipn"))) {

                        return true;
                }

                return false;
        }
}