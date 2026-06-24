package com.sweetshop.controller;

import com.sweetshop.dto.ContactResponse;
import com.sweetshop.service.ContactService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/contacts")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminContactController {

    private final ContactService contactService;

    public AdminContactController(
            ContactService contactService) {

        this.contactService = contactService;
    }

    @GetMapping
    public ResponseEntity<List<ContactResponse>> getAllContacts() {

        return ResponseEntity.ok(
                contactService.getAllContacts());
    }

    @GetMapping("/{contactId}")
    public ResponseEntity<ContactResponse> getContactById(
            @PathVariable Long contactId) {

        return ResponseEntity.ok(
                contactService.getContactById(
                        contactId));
    }

    @DeleteMapping("/{contactId}")
    public ResponseEntity<Void> deleteContact(
            @PathVariable Long contactId) {

        contactService.deleteContact(contactId);

        return ResponseEntity.noContent().build();
    }
}