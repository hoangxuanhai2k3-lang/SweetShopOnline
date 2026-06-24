package com.sweetshop.service;

import com.sweetshop.dto.ContactResponse;
import com.sweetshop.dto.CreateContactRequest;
import com.sweetshop.entity.Contact;
import com.sweetshop.repository.ContactRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContactService {

    private final ContactRepository contactRepository;

    public ContactService(
            ContactRepository contactRepository) {

        this.contactRepository = contactRepository;
    }

    /*
     * Khách hàng gửi thông tin liên hệ.
     */
    @Transactional
    public ContactResponse createContact(
            CreateContactRequest request) {

        Contact contact = new Contact();

        contact.setFullName(
                request.getFullName().trim());

        contact.setEmail(
                request.getEmail()
                        .trim()
                        .toLowerCase());

        contact.setPhone(
                request.getPhone() == null
                        ? ""
                        : request.getPhone().trim());

        contact.setMessage(
                request.getMessage().trim());

        Contact savedContact = contactRepository.save(contact);

        return toResponse(savedContact);
    }

    /*
     * Admin xem toàn bộ liên hệ mới nhất trước.
     */
    public List<ContactResponse> getAllContacts() {

        return contactRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /*
     * Admin xem chi tiết liên hệ.
     */
    public ContactResponse getContactById(
            Long contactId) {

        Contact contact = findContactById(contactId);

        return toResponse(contact);
    }

    /*
     * Admin xóa liên hệ đã xử lý.
     */
    @Transactional
    public void deleteContact(
            Long contactId) {

        Contact contact = findContactById(contactId);

        contactRepository.delete(contact);
    }

    private Contact findContactById(
            Long contactId) {

        return contactRepository
                .findById(contactId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy thông tin liên hệ"));
    }

    private ContactResponse toResponse(
            Contact contact) {

        return new ContactResponse(
                contact.getId(),
                contact.getFullName(),
                contact.getEmail(),
                contact.getPhone(),
                contact.getMessage(),
                contact.getCreatedAt());
    }
}
