package com.sweetshop.service;

import com.sweetshop.dto.ContactResponse;
import com.sweetshop.dto.CreateContactRequest;
import com.sweetshop.dto.ReplyContactRequest;
import com.sweetshop.entity.Contact;
import com.sweetshop.repository.ContactRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContactService {

    private final ContactRepository contactRepository;

    public ContactService(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    /*
     * Khách hàng gửi thông tin liên hệ.
     */
    @Transactional
    public ContactResponse createContact(CreateContactRequest request) {
        Contact contact = new Contact();

        contact.setFullName(request.getFullName().trim());

        contact.setEmail(
                request.getEmail()
                        .trim()
                        .toLowerCase());

        contact.setPhone(
                request.getPhone() == null
                        ? ""
                        : request.getPhone().trim());

        contact.setMessage(request.getMessage().trim());

        contact.setReplyStatus("CHUA_TRA_LOI");
        contact.setCustomerRead(false);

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
    public ContactResponse getContactById(Long contactId) {
        Contact contact = findContactById(contactId);

        return toResponse(contact);
    }

    /*
     * Admin trả lời liên hệ.
     */
    @Transactional
    public ContactResponse replyContact(
            Long contactId,
            ReplyContactRequest request) {

        Contact contact = findContactById(contactId);

        String replyContent = request.getAdminReply().trim();

        if (replyContent.isEmpty()) {
            throw new RuntimeException("Nội dung phản hồi không được để trống");
        }

        contact.setAdminReply(replyContent);
        contact.setRepliedAt(LocalDateTime.now());
        contact.setReplyStatus("DA_TRA_LOI");
        contact.setCustomerRead(false);

        Contact savedContact = contactRepository.save(contact);

        return toResponse(savedContact);
    }

    /*
     * Khách hàng xem các phản hồi admin đã trả lời theo email đăng nhập.
     */
    public List<ContactResponse> getMyReplies(String customerEmail) {
        String email = customerEmail.trim().toLowerCase();

        return contactRepository
                .findByEmailAndReplyStatusOrderByRepliedAtDesc(
                        email,
                        "DA_TRA_LOI")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /*
     * Khách hàng đánh dấu phản hồi đã đọc.
     */
    @Transactional
    public ContactResponse markReplyAsRead(
            Long contactId,
            String customerEmail) {

        Contact contact = findContactById(contactId);

        String email = customerEmail.trim().toLowerCase();

        if (!contact.getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Bạn không có quyền xem phản hồi này");
        }

        contact.setCustomerRead(true);

        Contact savedContact = contactRepository.save(contact);

        return toResponse(savedContact);
    }

    /*
     * Admin xóa liên hệ đã xử lý.
     */
    @Transactional
    public void deleteContact(Long contactId) {
        Contact contact = findContactById(contactId);

        contactRepository.delete(contact);
    }

    private Contact findContactById(Long contactId) {
        return contactRepository
                .findById(contactId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy thông tin liên hệ"));
    }

    private ContactResponse toResponse(Contact contact) {
        return new ContactResponse(
                contact.getId(),
                contact.getFullName(),
                contact.getEmail(),
                contact.getPhone(),
                contact.getMessage(),
                contact.getCreatedAt(),
                contact.getAdminReply(),
                contact.getRepliedAt(),
                contact.getReplyStatus(),
                contact.getCustomerRead());
    }
}