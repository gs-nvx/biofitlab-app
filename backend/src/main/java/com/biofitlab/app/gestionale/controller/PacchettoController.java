package com.biofitlab.app.gestionale.controller;

import com.biofitlab.app.gestionale.dto.PacchettoRequest;
import com.biofitlab.app.gestionale.dto.PacchettoResponse;
import com.biofitlab.app.gestionale.service.PacchettoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/gestionale/pacchetti")
public class PacchettoController {

    private final PacchettoService pacchettoService;

    public PacchettoController(PacchettoService pacchettoService) {
        this.pacchettoService = pacchettoService;
    }

    @PostMapping
    public ResponseEntity<PacchettoResponse> creaPacchetto(@Valid @RequestBody PacchettoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pacchettoService.creaPacchetto(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PacchettoResponse> aggiornaPacchetto(@PathVariable Long id,
                                                               @Valid @RequestBody PacchettoRequest request) {
        return ResponseEntity.ok(pacchettoService.aggiornaPacchetto(id, request));
    }

    @GetMapping
    public ResponseEntity<List<PacchettoResponse>> listaPacchetti() {
        return ResponseEntity.ok(pacchettoService.listaPacchetti());
    }
}