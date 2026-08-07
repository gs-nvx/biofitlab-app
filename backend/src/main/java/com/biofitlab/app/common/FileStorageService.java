package com.biofitlab.app.common;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;


@Service
public class FileStorageService {

    private final StorageProperties storageProperties;

    public FileStorageService(StorageProperties storageProperties) {
        this.storageProperties = storageProperties;
    }

    /**
     * Salva il file sotto {basePath}/{subDir}/ con nome generato, e ritorna
     * il path relativo da conservare a DB (es. "esercizi/12/a1b2c3.mp4").
     */
    public String store(MultipartFile file, String subDir) {
        try {
            Path targetDir = Path.of(storageProperties.basePath(), subDir);
            Files.createDirectories(targetDir);

            String extension = extractExtension(file.getOriginalFilename());
            String fileName = UUID.randomUUID() + extension;

            Path targetPath = targetDir.resolve(fileName);
            file.transferTo(targetPath);

            return subDir + "/" + fileName;
        } catch (IOException e) {
            throw new IllegalStateException("Errore nel salvataggio del file", e);
        }
    }

    public InputStream load(String relativePath) {
        try {
            Path fullPath = Path.of(storageProperties.basePath(), relativePath);
            return Files.newInputStream(fullPath);
        } catch (IOException e) {
            throw new ResourceNotFoundException("File non trovato: " + relativePath);
        }
    }

    private String extractExtension(String originalFilename) {
        if (originalFilename == null || !originalFilename.contains(".")) {
            return "";
        }
        return originalFilename.substring(originalFilename.lastIndexOf('.'));
    }
}