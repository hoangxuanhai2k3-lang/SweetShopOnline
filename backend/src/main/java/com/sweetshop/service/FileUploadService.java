package com.sweetshop.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileUploadService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    private final Path uploadPath;

    public FileUploadService(
            @Value("${app.upload.dir:uploads}") String uploadDir) {

        this.uploadPath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(this.uploadPath);
        } catch (IOException exception) {
            throw new RuntimeException(
                    "Không thể tạo thư mục uploads",
                    exception);
        }
    }

    public String uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Vui lòng chọn ảnh");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.startsWith("image/")) {

            throw new RuntimeException(
                    "File tải lên phải là hình ảnh");
        }

        String originalName = file.getOriginalFilename();
        String extension = getExtension(originalName);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new RuntimeException(
                    "Chỉ hỗ trợ ảnh JPG, JPEG, PNG hoặc WEBP");
        }

        String randomFileName = UUID.randomUUID() + "." + extension;

        Path targetLocation = uploadPath.resolve(randomFileName).normalize();

        if (!targetLocation.startsWith(uploadPath)) {
            throw new RuntimeException(
                    "Tên file không hợp lệ");
        }

        try {
            Files.copy(
                    file.getInputStream(),
                    targetLocation,
                    StandardCopyOption.REPLACE_EXISTING);

            return randomFileName;
        } catch (IOException exception) {
            throw new RuntimeException(
                    "Không thể lưu ảnh",
                    exception);
        }
    }

    private String getExtension(String fileName) {
        if (fileName == null ||
                !fileName.contains(".")) {

            throw new RuntimeException(
                    "Ảnh không có phần mở rộng hợp lệ");
        }

        return fileName
                .substring(fileName.lastIndexOf(".") + 1)
                .toLowerCase();
    }
}