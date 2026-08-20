package com.biofitlab.app.appuntamenti.controller;

import com.biofitlab.app.appuntamenti.StatoAppuntamento;
import com.biofitlab.app.appuntamenti.dto.AppuntamentoRequest;
import com.biofitlab.app.appuntamenti.dto.AppuntamentoResponse;
import com.biofitlab.app.appuntamenti.dto.FinestraLiberaResponse;
import com.biofitlab.app.appuntamenti.service.AppuntamentoService;
import com.biofitlab.app.common.PageResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/appuntamenti")
public class AppuntamentoController {

    private final AppuntamentoService appuntamentoService;

    public AppuntamentoController(AppuntamentoService appuntamentoService) {
        this.appuntamentoService = appuntamentoService;
    }

    // BOTH ADMIN AND CUSTOMER
    @PostMapping
    public ResponseEntity<AppuntamentoResponse> creaAppuntamento(Authentication authentication,
                                                                 @Valid @RequestBody AppuntamentoRequest request) {
        AppuntamentoResponse response = appuntamentoService.creaAppuntamento(authentication, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ADMIN
    @PutMapping("/{id}/conferma")
    public ResponseEntity<AppuntamentoResponse> conferma(@PathVariable Long id) {
        return ResponseEntity.ok(appuntamentoService.conferma(id));
    }

    @PutMapping("/{id}/rifiuta")
    public ResponseEntity<AppuntamentoResponse> rifiuta(@PathVariable Long id) {
        return ResponseEntity.ok(appuntamentoService.rifiuta(id));
    }

    @PutMapping("/{id}/annulla")
    public ResponseEntity<AppuntamentoResponse> annulla(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity.ok(appuntamentoService.annulla(authentication, id));
    }

    @PostMapping("/{id}/completa")
    public ResponseEntity<AppuntamentoResponse> completa(@PathVariable Long id) {
        return ResponseEntity.ok(appuntamentoService.completa(id));
    }

    @GetMapping
    public ResponseEntity<PageResponse<AppuntamentoResponse>> agendaCompleta(
            @RequestParam(required = false) Long clienteId,
            @RequestParam(required = false) StatoAppuntamento stato,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dataDa,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dataA,
            @PageableDefault(size = 50, sort = "dataOraInizio", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(appuntamentoService.cercaAgendaCompleta(clienteId, stato, dataDa, dataA, pageable));
    }

    @GetMapping("/me")
    public ResponseEntity<List<AppuntamentoResponse>> agendaPropria(
            Authentication authentication,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dataDa,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dataA) {
        return ResponseEntity.ok(appuntamentoService.agendaPropria(authentication, dataDa, dataA));
    }

    @GetMapping("/finestre-libere")
    public ResponseEntity<List<FinestraLiberaResponse>> finestreLibere(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataDa,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataA) {
        return ResponseEntity.ok(appuntamentoService.calcolaFinestreLibere(dataDa, dataA));
    }
}