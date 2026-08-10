package com.biofitlab.app.diete.controller;

import com.biofitlab.app.diete.service.CategoriaAlimentoService;
import com.biofitlab.app.diete.dto.CategoriaAlimentoRequest;
import com.biofitlab.app.diete.dto.CategoriaAlimentoResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@Slf4j
@RequestMapping("/api/v1/diete/categorie")
public class CategoriaAlimentoController {

    private final CategoriaAlimentoService categoriaService;

    public CategoriaAlimentoController(CategoriaAlimentoService categoriaService) {
        this.categoriaService = categoriaService;
    }

    // --- ADMIN ---

    @PostMapping
    public ResponseEntity<CategoriaAlimentoResponse> creaCategoria(@Valid @RequestBody CategoriaAlimentoRequest request) {
        log.info("chiamata POST ../api/v1/diete/categorie a creaCategoria ricevuta");
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriaService.creaCategoria(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoriaAlimentoResponse> aggiornaCategoria(@PathVariable Long id,
                                                                       @Valid @RequestBody CategoriaAlimentoRequest request) {
        log.info("chiamata PUT ../api/v1/diete/categorie/{id} ad aggiornaCategoria ricevuta");
        return ResponseEntity.ok(categoriaService.aggiornaCategoria(id, request));
    }

    @GetMapping
    public ResponseEntity<List<CategoriaAlimentoResponse>> listaCategorie() {
        log.info("chiamata GET ../api/v1/diete/categorie a listaCategorie ricevuta");
        return ResponseEntity.ok(categoriaService.listaCategorie());
    }
}