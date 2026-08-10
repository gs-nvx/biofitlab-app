package com.biofitlab.app.gestionale.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.gestionale.dto.ClienteUpdateRequest;
import com.biofitlab.app.gestionale.service.ClienteService;
import com.biofitlab.app.gestionale.dto.ClienteCreateRequest;
import com.biofitlab.app.gestionale.dto.ClienteResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/gestionale/clienti")
@Slf4j
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    // --- ADMIN ---

    @PostMapping
    public ResponseEntity<ClienteResponse> creaCliente(@Valid @RequestBody ClienteCreateRequest request) {
        log.info("chiamata POST ../api/v1/gestionale/clienti a creaCliente ricevuta ");
        ClienteResponse response = clienteService.creaCliente(request);
        log.info("richiesta di creazione cliente processata correttamente, cliente creato ");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<ClienteResponse>> listaClienti(
            @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        log.info("chiamata GET ../api/v1/gestionale/clienti a listaClienti ricevuta");
        return ResponseEntity.ok(clienteService.listaClienti(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClienteResponse> getCliente(@PathVariable Long id) {
        log.info("chiamata GET ../api/v1/gestionale/clienti/{id} a getCliente ricevuta per cliente: {}", id);
        return ResponseEntity.ok(clienteService.getCliente(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClienteResponse> aggiornaCliente(@PathVariable Long id,
                                                           @Valid @RequestBody ClienteUpdateRequest request) {
        return ResponseEntity.ok(clienteService.aggiornaCliente(id, request));
    }
}