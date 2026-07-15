package com.sweetshop.repository;

import com.sweetshop.entity.Contact;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContactRepository extends JpaRepository<Contact, Long> {
    List<Contact> findAllByOrderByCreatedAtDesc();

    List<Contact> findByEmailAndReplyStatusOrderByRepliedAtDesc(
            String email,
            String replyStatus);
}