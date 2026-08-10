package com.biofitlab.app.gestionale.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.gestionale.dto.AcquistoPacchettoRequest;
import com.biofitlab.app.gestionale.dto.AcquistoPacchettoResponse;
import com.biofitlab.app.gestionale.service.AcquistoPacchettoService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/gestionale/acquisti")
public class AcquistoPacchettoController {

    private final AcquistoPacchettoService acquistoService;

    public AcquistoPacchettoController(AcquistoPacchettoService acquistoService) {
        this.acquistoService = acquistoService;
    }

    @PostMapping
    public ResponseEntity<AcquistoPacchettoResponse> creaAcquisto(@Valid @RequestBody AcquistoPacchettoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(acquistoService.creaAcquisto(request));
    }

    @PostMapping("/{id}/incontro")
    public ResponseEntity<AcquistoPacchettoResponse> segnaIncontroEffettuato(@PathVariable Long id) {
        return ResponseEntity.ok(acquistoService.segnaIncontroEffettuato(id));
    }

    @PostMapping("/{id}/annulla")
    public ResponseEntity<AcquistoPacchettoResponse> annullaAcquisto(@PathVariable Long id) {
        return ResponseEntity.ok(acquistoService.annullaAcquisto(id));
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PageResponse<AcquistoPacchettoResponse>> listaAcquistiCliente(
            @PathVariable Long clienteId,
            @PageableDefault(size = 20, sort = "dataAcquisto", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(acquistoService.listaAcquistiCliente(clienteId, pageable));
    }

    @GetMapping("/cliente/{clienteId}/non-fatturati")
    public ResponseEntity<List<AcquistoPacchettoResponse>> listaNonFatturati(@PathVariable Long clienteId) {
        return ResponseEntity.ok(acquistoService.listaNonFatturati(clienteId));
    }
}