package com.skillbridge.backend.student.service;

import com.skillbridge.backend.common.exception.BusinessRuleException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".pdf", ".png", ".jpg", ".jpeg");
    private final Path rootLocation;

    public FileStorageService(@Value("${skillbridge.storage.upload-dir:./uploads}") String uploadDir) {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public String storeFile(MultipartFile file, String subFolder) {
        if (file == null || file.isEmpty()) {
            throw new BusinessRuleException("Uploaded file cannot be empty.");
        }
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file.pdf";
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0) {
            ext = original.substring(dot).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BusinessRuleException("Unsupported file type. Allowed: PDF, PNG, JPG.");
        }

        try {
            Path targetDir = rootLocation.resolve(subFolder).normalize();
            Files.createDirectories(targetDir);
            String storedName = UUID.randomUUID() + ext;
            Path targetFile = targetDir.resolve(storedName).normalize();
            if (!targetFile.startsWith(targetDir)) {
                throw new BusinessRuleException("Invalid file path.");
            }
            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);
            return subFolder + "/" + storedName;
        } catch (IOException ex) {
            throw new BusinessRuleException("Failed to store uploaded file: " + ex.getMessage());
        }
    }

    public Resource loadAsResource(String relativePath) {
        try {
            Path resolved = rootLocation.resolve(relativePath).normalize();
            if (!resolved.startsWith(rootLocation)) {
                throw new BusinessRuleException("Invalid file access path.");
            }
            Resource resource = new UrlResource(resolved.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new BusinessRuleException("File not found on storage.");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new BusinessRuleException("Malformed file path.");
        }
    }
}
