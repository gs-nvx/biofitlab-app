package com.biofitlab.app.allenamenti.controller;

import com.biofitlab.app.allenamenti.service.FeedbackAllenamentoService;
import com.biofitlab.app.allenamenti.dto.FeedbackAllenamentoRequest;
import com.biofitlab.app.allenamenti.dto.FeedbackAllenamentoResponse;
import com.biofitlab.app.common.PageResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@Slf4j
@RequestMapping("/api/v1/allenamenti/feedback")
public class FeedbackAllenamentoController {

    private final FeedbackAllenamentoService feedbackService;

    public FeedbackAllenamentoController(FeedbackAllenamentoService feedbackService) {
        this.feedbackService = feedbackService;
    }

    // --- ADMIN ---

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<FeedbackAllenamentoResponse>> listaFeedbackCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 20, sort = "data", direction = org.springframework.data.domain.Sort.Direction.DESC) Pageable pageable) {
        log.info("chiamata a listaFeedbackCliente ricevuta con id {}", clienteId);
        return ResponseEntity.ok(feedbackService.listaFeedbackCliente(clienteId, pageable));
    }

    // --- CLIENTE ---

    @PostMapping
    public ResponseEntity<FeedbackAllenamentoResponse> creaFeedback(Authentication authentication,
                                                                    @Valid @RequestBody FeedbackAllenamentoRequest request) {
        log.info("chiamata a creaFeedback ricevuta");
        FeedbackAllenamentoResponse response = feedbackService.creaFeedback(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

}