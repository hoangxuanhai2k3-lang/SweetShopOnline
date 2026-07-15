package com.sweetshop.controller;

import com.sweetshop.dto.ContactResponse;
import com.sweetshop.dto.ReplyContactRequest;
import com.sweetshop.service.ContactService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/contacts")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminContactController {

    private final ContactService contactService;

    public AdminContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @GetMapping
    public ResponseEntity<List<ContactResponse>> getAllContacts() {
        return ResponseEntity.ok(contactService.getAllContacts());
    }

    @GetMapping("/{contactId}")
    public ResponseEntity<ContactResponse> getContactById(
            @PathVariable Long contactId) {

        return ResponseEntity.ok(contactService.getContactById(contactId));
    }

    @PutMapping("/{contactId}/reply")
    public ResponseEntity<ContactResponse> replyContact(
            @PathVariable Long contactId,
            @Valid @RequestBody ReplyContactRequest request) {

        ContactResponse response =
                contactService.replyContact(contactId, request);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{contactId}")
    public ResponseEntity<String> deleteContact(
            @PathVariable Long contactId) {

        contactService.deleteContact(contactId);

        return ResponseEntity.ok("Xóa liên hệ thành công");
    }
}