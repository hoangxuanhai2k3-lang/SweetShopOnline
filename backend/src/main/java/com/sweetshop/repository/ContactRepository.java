package com.sweetshop.repository;
import com.sweetshop.entity.Contact;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ContactRepository extends JpaRepository<Contact, Long> {}
