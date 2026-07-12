package com.sweetshop.controller;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private static final String UPLOAD_DIR = "uploads/";

    @PostMapping
    public ResponseEntity<?> uploadImage(
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        if (file == null || file.isEmpty()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Vui lòng chọn file ảnh"
                    ));
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Tên file không hợp lệ"
                    ));
        }

        String lowerName = originalFilename.toLowerCase();

        if (!lowerName.endsWith(".jpg")
                && !lowerName.endsWith(".jpeg")
                && !lowerName.endsWith(".png")
                && !lowerName.endsWith(".webp")) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Chỉ cho phép upload file JPG, JPEG, PNG hoặc WEBP"
                    ));
        }

        File uploadFolder = new File(UPLOAD_DIR);

        if (!uploadFolder.exists()) {
            uploadFolder.mkdirs();
        }

        String extension = originalFilename.substring(
                originalFilename.lastIndexOf(".")
        );

        String newFilename =
                UUID.randomUUID() + extension;

        Path filePath = Paths.get(
                UPLOAD_DIR,
                newFilename
        );

        Files.copy(
                file.getInputStream(),
                filePath
        );

        String imageUrl = "/uploads/" + newFilename;

        return ResponseEntity.ok(
                Map.of(
                        "url", imageUrl,
                        "imageUrl", imageUrl,
                        "filename", newFilename
                )
        );
    }
}