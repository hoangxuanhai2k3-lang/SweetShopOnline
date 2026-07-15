package com.sweetshop.controller;

import com.sweetshop.dto.ContactResponse;
import com.sweetshop.dto.CreateContactRequest;
import com.sweetshop.service.ContactService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contacts")
@CrossOrigin(origins = "http://localhost:5173")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    /*
     * Khách gửi liên hệ.
     */
    @PostMapping
    public ResponseEntity<ContactResponse> createContact(
            @Valid @RequestBody CreateContactRequest request) {

        ContactResponse response = contactService.createContact(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    /*
     * Khách xem phản hồi admin đã trả lời.
     */
    @GetMapping("/my-replies")
    public ResponseEntity<List<ContactResponse>> getMyReplies(
            Authentication authentication) {

        List<ContactResponse> responses =
                contactService.getMyReplies(authentication.getName());

        return ResponseEntity.ok(responses);
    }

    /*
     * Khách đánh dấu phản hồi đã đọc.
     */
    @PutMapping("/{contactId}/read")
    public ResponseEntity<ContactResponse> markReplyAsRead(
            @PathVariable Long contactId,
            Authentication authentication) {

        ContactResponse response =
                contactService.markReplyAsRead(
                        contactId,
                        authentication.getName());

        return ResponseEntity.ok(response);
    }
}