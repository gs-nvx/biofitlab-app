package com.biofitlab.app.allenamenti.controller;

import com.biofitlab.app.allenamenti.dto.EsecuzioneGiornoRequest;
import com.biofitlab.app.allenamenti.dto.EsecuzioneGiornoResponse;
import com.biofitlab.app.allenamenti.service.EsecuzioneGiornoService;
import com.biofitlab.app.common.PageResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/allenamenti/esecuzioni")
public class EsecuzioneGiornoController {

    private final EsecuzioneGiornoService esecuzioneService;

    public EsecuzioneGiornoController(EsecuzioneGiornoService esecuzioneService) {
        this.esecuzioneService = esecuzioneService;
    }

    // --- ADMIN ---

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<EsecuzioneGiornoResponse>> listaEsecuzioniCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 20, sort = "data", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(esecuzioneService.listaEsecuzioniCliente(clienteId, pageable));
    }

    // --- CLIENTE ---

    @PostMapping
    public ResponseEntity<EsecuzioneGiornoResponse> creaEsecuzione(Authentication authentication,
                                                                   @Valid @RequestBody EsecuzioneGiornoRequest request) {
        EsecuzioneGiornoResponse response = esecuzioneService.creaEsecuzione(authentication, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<PageResponse<EsecuzioneGiornoResponse>> listaEsecuzioniProprie(
            Authentication authentication,
            @PageableDefault(size = 20, sort = "data", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(esecuzioneService.listaEsecuzioniProprie(authentication, pageable));
    }
}