package com.sweetshop.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "contacts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Contact {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;

    private String email;

    private String phone;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Column(columnDefinition = "TEXT")
    private String adminReply;

    private LocalDateTime createdAt;

    private LocalDateTime repliedAt;

    private String replyStatus = "CHUA_TRA_LOI";

    private Boolean customerRead = false;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }

        if (replyStatus == null) {
            replyStatus = "CHUA_TRA_LOI";
        }

        if (customerRead == null) {
            customerRead = false;
        }
    }
}