package com.biofitlab.app.diete.controller;

import com.biofitlab.app.diete.service.SelezioneAlternativaService;
import com.biofitlab.app.diete.dto.SelezioneAlternativaRequest;
import com.biofitlab.app.diete.dto.SelezioneAlternativaResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Slf4j
@RequestMapping("/api/v1/diete/selezioni")
public class SelezioneAlternativaController {

    private final SelezioneAlternativaService selezioneService;

    public SelezioneAlternativaController(SelezioneAlternativaService selezioneService) {
        this.selezioneService = selezioneService;
    }

    // --- CLIENTE ---

    @PostMapping
    public ResponseEntity<SelezioneAlternativaResponse> creaSelezione(Authentication authentication,
                                                                      @Valid @RequestBody SelezioneAlternativaRequest request) {
        log.info("chiamata POST ../api/v1/diete/selezioni a creaSelezione ricevuta");
        SelezioneAlternativaResponse response = selezioneService.creaSelezione(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}