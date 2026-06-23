package com.sweetshop.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginResponse {

    private String message;

    private String token;

    private String tokenType;

    private Long userId;

    private String fullName;

    private String email;

    private String role;
}