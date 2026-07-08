package com.sweetshop.repository;

import com.sweetshop.entity.Payment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository
        extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(
            Long orderId);

    Optional<Payment> findByTransactionReference(
            String transactionReference);
}