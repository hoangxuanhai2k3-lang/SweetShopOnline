package com.sweetshop.controller;

import com.sweetshop.dto.ChatbotRequest;
import com.sweetshop.dto.ChatbotResponse;
import com.sweetshop.service.ChatbotService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "http://localhost:5173")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
        System.out.println("===== CHATBOT CONTROLLER LOADED =====");
    }

    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        return ResponseEntity.ok("Chatbot API is running");
    }

    @PostMapping("/ask")
    public ResponseEntity<ChatbotResponse> ask(
            @RequestBody ChatbotRequest request) {

        ChatbotResponse response = chatbotService.ask(request);

        return ResponseEntity.ok(response);
    }
}