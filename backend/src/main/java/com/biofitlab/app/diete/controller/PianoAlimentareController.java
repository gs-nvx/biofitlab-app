package com.biofitlab.app.diete.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.diete.dto.DuplicaPianoRequest;
import com.biofitlab.app.diete.service.PianoAlimentareService;
import com.biofitlab.app.diete.dto.PianoAlimentareRequest;
import com.biofitlab.app.diete.dto.PianoAlimentareResponse;
import com.biofitlab.app.diete.dto.PianoAlimentareSummary;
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
@RequestMapping("/api/v1/diete/piani")
public class PianoAlimentareController {

    private final PianoAlimentareService pianoService;

    public PianoAlimentareController(PianoAlimentareService pianoService) {
        this.pianoService = pianoService;
    }

    // --- ADMIN ---

    @PostMapping
    public ResponseEntity<PianoAlimentareResponse> creaPiano(@Valid @RequestBody PianoAlimentareRequest request) {
        log.info("chiamata POST ../api/v1/diete/piani a creaPiano ricevuta");
        return ResponseEntity.status(HttpStatus.CREATED).body(pianoService.creaPiano(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PianoAlimentareResponse> aggiornaPiano(@PathVariable Long id,
                                                                 @Valid @RequestBody PianoAlimentareRequest request) {
        log.info("chiamata PUT ../api/v1/diete/piani/{id} a aggiornaPiano ricevuta per piano: {}", id);
        return ResponseEntity.ok(pianoService.aggiornaPiano(id, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PianoAlimentareResponse> getPiano(@PathVariable Long id) {
        log.info("chiamata GET ../api/v1/diete/piani/{id} a getPiano ricevuta per piano: {}", id);
        return ResponseEntity.ok(pianoService.getPiano(id));
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<PianoAlimentareSummary>> listaPianiCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 10, sort = "dataInizio") Pageable pageable) {
        log.info("chiamata GET ../api/v1/diete/piani/cliente/{clienteId} a listaPianiCliente ricevuta per cliente: {}", clienteId);
        return ResponseEntity.ok(pianoService.listaPianiCliente(clienteId, pageable));
    }

    @GetMapping("/template")
    public ResponseEntity<PageResponse<PianoAlimentareSummary>> listaTemplate(
            @PageableDefault(size = 20, sort = "nome") Pageable pageable) {
        return ResponseEntity.ok(pianoService.listaTemplate(pageable));
    }

    @PostMapping("/{id}/duplica")
    public ResponseEntity<PianoAlimentareResponse> duplicaPiano(
            @PathVariable Long id,
            @RequestBody DuplicaPianoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pianoService.duplicaPiano(id, request));
    }

    // --- CLIENTE ---

    @GetMapping("/me/corrente")
    public ResponseEntity<PianoAlimentareResponse> getPianoCorrente(Authentication authentication) {
        log.info("chiamata GET ../api/v1/diete/piani/me/corrente a getPianoCorrente ricevuta");
        return ResponseEntity.ok(pianoService.getPianoCorrenteDelCliente(authentication.getName()));
    }
}