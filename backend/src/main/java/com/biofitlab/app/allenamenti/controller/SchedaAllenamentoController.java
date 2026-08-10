package com.biofitlab.app.allenamenti.controller;

import com.biofitlab.app.allenamenti.dto.DuplicaSchedaRequest;
import com.biofitlab.app.allenamenti.service.SchedaAllenamentoService;
import com.biofitlab.app.allenamenti.dto.SchedaAllenamentoRequest;
import com.biofitlab.app.allenamenti.dto.SchedaAllenamentoResponse;
import com.biofitlab.app.allenamenti.dto.SchedaAllenamentoSummary;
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
@RequestMapping("/api/v1/allenamenti/schede")
public class SchedaAllenamentoController {

    private final SchedaAllenamentoService schedaService;

    public SchedaAllenamentoController(SchedaAllenamentoService schedaService) {
        this.schedaService = schedaService;
    }

    // --- ADMIN ---

    @PostMapping
    public ResponseEntity<SchedaAllenamentoResponse> creaScheda(@Valid @RequestBody SchedaAllenamentoRequest request) {
        log.info("chiamata a creaScheda ricevuta");
        return ResponseEntity.status(HttpStatus.CREATED).body(schedaService.creaScheda(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SchedaAllenamentoResponse> aggiornaScheda(@PathVariable Long id,
                                                                    @Valid @RequestBody SchedaAllenamentoRequest request) {
        log.info("chiamata a aggiornaScheda ricevuta");
        return ResponseEntity.ok(schedaService.aggiornaScheda(id, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SchedaAllenamentoResponse> getScheda(@PathVariable Long id) {
        log.info("chiamata a getScheda ricevuta");
        return ResponseEntity.ok(schedaService.getScheda(id));
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<SchedaAllenamentoSummary>> listaSchedeCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 10, sort = "dataInizio") Pageable pageable) {
        log.info("chiamata a listaSchedeCliente ricevuta");
        return ResponseEntity.ok(schedaService.listaSchedeCliente(clienteId, pageable));
    }

    @GetMapping("/template")
    public ResponseEntity<PageResponse<SchedaAllenamentoSummary>> listaTemplate(
            @PageableDefault(size = 20, sort = "nome") Pageable pageable) {
        return ResponseEntity.ok(schedaService.listaTemplate(pageable));
    }

    @PostMapping("/{id}/duplica")
    public ResponseEntity<SchedaAllenamentoResponse> duplicaScheda(
            @PathVariable Long id,
            @RequestBody DuplicaSchedaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(schedaService.duplicaScheda(id, request));
    }

    // --- CLIENTE ---

    @GetMapping("/me/corrente")
    public ResponseEntity<SchedaAllenamentoResponse> getSchedaCorrente(Authentication authentication) {
        log.info("chiamata a getSchedaCorrente ricevuta");
        return ResponseEntity.ok(schedaService.getSchedaCorrenteDelCliente(authentication.getName()));
    }

}