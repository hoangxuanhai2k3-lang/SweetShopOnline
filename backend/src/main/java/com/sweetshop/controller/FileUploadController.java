package com.sweetshop.controller;

import com.sweetshop.service.FileUploadService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/uploads")
@CrossOrigin(origins = "http://localhost:5173")
public class FileUploadController {

    private final FileUploadService fileUploadService;

    public FileUploadController(
            FileUploadService fileUploadService) {

        this.fileUploadService = fileUploadService;
    }

    @PostMapping("/image")
    public ResponseEntity<Map<String, String>> uploadImage(
            @RequestParam("file") MultipartFile file) {

        String fileName = fileUploadService.uploadImage(file);

        String imageUrl = "http://localhost:8080/uploads/" + fileName;

        return ResponseEntity.ok(
                Map.of(
                        "fileName", fileName,
                        "imageUrl", imageUrl));
    }
}