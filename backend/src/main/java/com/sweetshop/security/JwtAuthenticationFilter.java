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
public class JwtAuthenticationFilter extends OncePerRequestFilter {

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

        String authorizationHeader = request.getHeader("Authorization");

        System.out.println(
                "AUTH HEADER = " + authorizationHeader);

        if (authorizationHeader == null
                || !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7).trim();

        try {
            String email = jwtService.extractEmail(token);

            System.out.println(
                    "JWT EMAIL = " + email);

            User user = userRepository
                    .findByEmail(email)
                    .orElse(null);

            if (user == null) {
                System.out.println(
                        "JWT USER NOT FOUND");

                filterChain.doFilter(request, response);
                return;
            }

            boolean tokenValid = jwtService.isTokenValid(
                    token,
                    user.getEmail());

            System.out.println(
                    "JWT TOKEN VALID = " + tokenValid);

            System.out.println(
                    "JWT USER ENABLED = "
                            + user.getEnabled());

            System.out.println(
                    "JWT USER ROLE = "
                            + user.getRole().getName());

            if (tokenValid
                    && Boolean.TRUE.equals(
                            user.getEnabled())) {

                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(
                        "ROLE_"
                                + user.getRole()
                                        .getName());

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        user.getEmail(),
                        null,
                        Collections.singletonList(
                                authority));

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authentication);

                System.out.println(
                        "JWT AUTH SUCCESS");
            }

        } catch (Exception exception) {
            System.out.println(
                    "JWT ERROR TYPE = "
                            + exception.getClass()
                                    .getName());

            System.out.println(
                    "JWT ERROR MESSAGE = "
                            + exception.getMessage());
        }

        filterChain.doFilter(request, response);
    }
}