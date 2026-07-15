package com.sweetshop.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ContactResponse {
    private Long contactId;
    private String fullName;
    private String email;
    private String phone;
    private String message;
    private LocalDateTime createdAt;

    private String adminReply;
    private LocalDateTime repliedAt;
    private String replyStatus;
    private Boolean customerRead;
}