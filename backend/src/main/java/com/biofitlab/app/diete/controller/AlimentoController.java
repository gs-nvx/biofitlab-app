package com.biofitlab.app.diete.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.diete.service.AlimentoService;
import com.biofitlab.app.diete.dto.AlimentoRequest;
import com.biofitlab.app.diete.dto.AlimentoResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@Slf4j
@RequestMapping("/api/v1/diete/alimenti")
public class AlimentoController {

    private final AlimentoService alimentoService;

    public AlimentoController(AlimentoService alimentoService) {
        this.alimentoService = alimentoService;
    }

    // --- ADMIN ---

    @PostMapping
    public ResponseEntity<AlimentoResponse> creaAlimento(@Valid @RequestBody AlimentoRequest request) {
        log.info("chiamata POST ../api/v1/diete/alimenti a creaAlimento ricevuta");
        return ResponseEntity.status(HttpStatus.CREATED).body(alimentoService.creaAlimento(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlimentoResponse> aggiornaAlimento(@PathVariable Long id,
                                                             @Valid @RequestBody AlimentoRequest request) {
        log.info("chiamata PUT ../api/v1/diete/alimenti/{id} ad aggiornaAlimento ricevuta per alimento {}", id);
        return ResponseEntity.ok(alimentoService.aggiornaAlimento(id, request));
    }

    @GetMapping
    public ResponseEntity<PageResponse<AlimentoResponse>> cercaAlimenti(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) Long categoriaId,
            @PageableDefault(size = 30, sort = "nome") Pageable pageable) {
        return ResponseEntity.ok(alimentoService.cercaAlimenti(nome, categoriaId, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlimentoResponse> getAlimento(@PathVariable Long id) {
        log.info("chiamata GET ../api/v1/diete/alimenti/{id} a getAlimento ricevuta per alimento {}", id);
        return ResponseEntity.ok(alimentoService.getAlimento(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminaAlimento(@PathVariable Long id) {
        alimentoService.eliminaAlimento(id);
        log.info("chiamata DELETE ../api/v1/diete/alimenti/{id} ad eliminaAlimento ricevuta per alimento {}", id);
        return ResponseEntity.noContent().build();
    }
}