package com.biofitlab.app.progressi.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.progressi.dto.ObiettivoRequest;
import com.biofitlab.app.progressi.dto.ObiettivoResponse;
import com.biofitlab.app.progressi.dto.ObiettivoUpdateRequest;
import com.biofitlab.app.progressi.service.ObiettivoService;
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
@RequestMapping("/api/v1/progressi/obiettivi")
public class ObiettivoController {

    private final ObiettivoService obiettivoService;

    public ObiettivoController(ObiettivoService obiettivoService) {
        this.obiettivoService = obiettivoService;
    }

    @PostMapping
    public ResponseEntity<ObiettivoResponse> creaObiettivo(Authentication authentication,
                                                           @Valid @RequestBody ObiettivoRequest request) {
        ObiettivoResponse response = obiettivoService.creaObiettivo(authentication, request);
        log.info("chiamata POST ../api/v1/progressi/obiettivi a creaObiettivo ricevuta");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ObiettivoResponse> aggiornaObiettivo(@PathVariable Long id,
                                                               @Valid @RequestBody ObiettivoUpdateRequest request) {
        log.info("chiamata PUT ../api/v1/progressi/obiettivi/{id} ad aggiornaObiettivo ricevuta per obiettivo: {}", id);
        return ResponseEntity.ok(obiettivoService.aggiornaObiettivo(id, request));
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<ObiettivoResponse>> listaObiettiviCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 20, sort = "dataCreazione") Pageable pageable) {
        log.info("chiamata GET ../api/v1/progressi/obiettivi/cliente/{clienteId} a listaObiettiviCliente ricevuta per cliente: {}", clienteId);
        return ResponseEntity.ok(obiettivoService.listaObiettiviCliente(clienteId, pageable));
    }

    @GetMapping("/me")
    public ResponseEntity<PageResponse<ObiettivoResponse>> listaObiettiviPropri(
            Authentication authentication,
            @PageableDefault(size = 20, sort = "dataCreazione") Pageable pageable) {
        log.info("chiamata GET ../api/v1/progressi/obiettivi/me a listaObiettiviPropri ricevuta");
        return ResponseEntity.ok(obiettivoService.listaObiettiviPropri(authentication, pageable));
    }
}