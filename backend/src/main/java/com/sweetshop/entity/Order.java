package com.sweetshop.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
    private String customerName;
    private String phone;
    private String address;
    private BigDecimal totalAmount;
    private String status = "PENDING";
    private LocalDateTime createdAt = LocalDateTime.now();
}
