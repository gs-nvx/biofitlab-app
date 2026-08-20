package com.biofitlab.app.appuntamenti.controller;

import com.biofitlab.app.appuntamenti.dto.DisponibilitaSettimanaleRequest;
import com.biofitlab.app.appuntamenti.dto.DisponibilitaSettimanaleResponse;
import com.biofitlab.app.appuntamenti.service.DisponibilitaSettimanaleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/appuntamenti/disponibilita")
public class DisponibilitaSettimanaleController {

    private final DisponibilitaSettimanaleService disponibilitaService;

    public DisponibilitaSettimanaleController(DisponibilitaSettimanaleService disponibilitaService) {
        this.disponibilitaService = disponibilitaService;
    }

    @PostMapping
    public ResponseEntity<DisponibilitaSettimanaleResponse> crea(@Valid @RequestBody DisponibilitaSettimanaleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(disponibilitaService.crea(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> elimina(@PathVariable Long id) {
        disponibilitaService.elimina(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<DisponibilitaSettimanaleResponse>> lista() {
        return ResponseEntity.ok(disponibilitaService.lista());
    }
}