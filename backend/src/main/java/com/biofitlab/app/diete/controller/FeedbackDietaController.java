package com.biofitlab.app.diete.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.diete.service.FeedbackDietaService;
import com.biofitlab.app.diete.dto.FeedbackDietaRequest;
import com.biofitlab.app.diete.dto.FeedbackDietaResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@Slf4j
@RequestMapping("/api/v1/diete/feedback")
public class FeedbackDietaController {

    private final FeedbackDietaService feedbackService;

    public FeedbackDietaController(FeedbackDietaService feedbackService) {
        this.feedbackService = feedbackService;
    }

    // --- ADMIN ---

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<FeedbackDietaResponse>> listaFeedbackCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 20, sort = "data", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("chiamata GET ../api/v1/diete/feedback/cliente/{clienteId} a listaFeedbackCliente ricevuta per cliente: {}", clienteId);
        return ResponseEntity.ok(feedbackService.listaFeedbackCliente(clienteId, pageable));
    }

    // --- CLIENTE ---

    @PostMapping
    public ResponseEntity<FeedbackDietaResponse> creaFeedback(Authentication authentication,
                                                              @Valid @RequestBody FeedbackDietaRequest request) {
        log.info("chiamata POST ../api/v1/diete/feedback a creaFeedback ricevuta");
        FeedbackDietaResponse response = feedbackService.creaFeedback(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


}