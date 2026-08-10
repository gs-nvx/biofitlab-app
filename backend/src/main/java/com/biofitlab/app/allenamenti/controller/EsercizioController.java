package com.biofitlab.app.allenamenti.controller;

import com.biofitlab.app.allenamenti.entity.GruppoMuscolare;
import com.biofitlab.app.allenamenti.service.EsercizioService;
import com.biofitlab.app.allenamenti.dto.EsercizioRequest;
import com.biofitlab.app.allenamenti.dto.EsercizioResponse;
import com.biofitlab.app.common.PageResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@RestController
@RequestMapping("/api/v1/allenamenti/esercizi")
public class EsercizioController {

    private final EsercizioService esercizioService;

    public EsercizioController(EsercizioService esercizioService) {
        this.esercizioService = esercizioService;
    }

    // --- ADMIN ---

    @PostMapping
    public ResponseEntity<EsercizioResponse> creaEsercizio(@Valid @RequestBody EsercizioRequest request) {
        log.info("chiamata a creaEsercizio ricevuta");
        return ResponseEntity.status(HttpStatus.CREATED).body(esercizioService.creaEsercizio(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EsercizioResponse> aggiornaEsercizio(@PathVariable Long id,
                                                               @Valid @RequestBody EsercizioRequest request) {
        log.info("chiamata a aggiornaEsercizio ricevuta");
        return ResponseEntity.ok(esercizioService.aggiornaEsercizio(id, request));
    }

    @GetMapping
    public ResponseEntity<PageResponse<EsercizioResponse>> cercaEsercizi(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) GruppoMuscolare gruppoMuscolare,
            @RequestParam(required = false) String attrezzatura,
            @PageableDefault(size = 20, sort = "nome") Pageable pageable) {
        log.info("chiamata a cercaEsercizio ricevuta");
        return ResponseEntity.ok(esercizioService.cercaEsercizi(nome, gruppoMuscolare, attrezzatura, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EsercizioResponse> getEsercizio(@PathVariable Long id) {
        log.info("chiamata a getEsercizio ricevuta");
        return ResponseEntity.ok(esercizioService.getEsercizio(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminaEsercizio(@PathVariable Long id) {
        log.info("chiamata a eliminaEsercizio ricevuta");
        esercizioService.eliminaEsercizio(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{id}/video", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> caricaVideo(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        log.info("chiamata a caricaVideo ricevuta");
        esercizioService.caricaVideo(id, file);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/video")
    public ResponseEntity<InputStreamResource> scaricaVideo(@PathVariable Long id) {
        log.info("chiamata a scaricaVideo ricevuta");
        InputStreamResource resource = new InputStreamResource(esercizioService.scaricaVideo(id));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "video/mp4")
                .body(resource);
    }

    @GetMapping("/gruppi-muscolari")
    public ResponseEntity<GruppoMuscolare[]> listaGruppiMuscolari() {
        return ResponseEntity.ok(GruppoMuscolare.values());
    }
}