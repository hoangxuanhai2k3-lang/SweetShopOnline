package com.sweetshop.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class ContactResponse {

    private Long contactId;
    private String fullName;
    private String email;
    private String phone;
    private String message;
    private LocalDateTime createdAt;
}