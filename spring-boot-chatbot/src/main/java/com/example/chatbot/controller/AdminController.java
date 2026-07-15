package com.example.chatbot.controller;

import com.example.chatbot.model.Conversation;
import com.example.chatbot.service.ProductService;
import com.example.chatbot.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final ChatService chatService;
    private final ProductService productService;

    @Autowired
    public AdminController(ChatService chatService, ProductService productService) {
        this.chatService = chatService;
        this.productService = productService;
    }

    @GetMapping("/conversations")
    public List<Conversation> getAllConversations() {
        return chatService.getAllConversations();
    }

    // Additional admin-related methods can be added here
}