package com.biofitlab.app.progressi.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.progressi.dto.MisuraCorporeaRequest;
import com.biofitlab.app.progressi.dto.MisuraCorporeaResponse;
import com.biofitlab.app.progressi.service.MisuraCorporeaService;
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
@RequestMapping("/api/v1/progressi/misure")
public class MisuraCorporeaController {

    private final MisuraCorporeaService misuraService;

    public MisuraCorporeaController(MisuraCorporeaService misuraService) {
        this.misuraService = misuraService;
    }

    @PostMapping
    public ResponseEntity<MisuraCorporeaResponse> creaMisura(Authentication authentication,
                                                             @Valid @RequestBody MisuraCorporeaRequest request) {
        log.info("chiamata POST ../api/v1/progressi/misure a creaMisura ricevuta");
        MisuraCorporeaResponse response = misuraService.creaMisura(authentication, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<MisuraCorporeaResponse>> listaMisureCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 20, sort = "data", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("chiamata GET ../api/v1/progressi/misure/cliente/{clienteId} a listaMisureCliente ricevuta per cliente: {}", clienteId);
        return ResponseEntity.ok(misuraService.listaMisureCliente(clienteId, pageable));
    }

    @GetMapping("/me")
    public ResponseEntity<PageResponse<MisuraCorporeaResponse>> listaMisureProprie(
            Authentication authentication,
            @PageableDefault(size = 20, sort = "data", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("chiamata GET ../api/v1/progressi/misure/me a listaMisureProprie ricevuta");
        return ResponseEntity.ok(misuraService.listaMisureProprie(authentication, pageable));
    }
}