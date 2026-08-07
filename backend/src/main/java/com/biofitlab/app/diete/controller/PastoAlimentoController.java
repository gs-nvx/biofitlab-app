package com.biofitlab.app.diete.controller;

import com.biofitlab.app.diete.service.PastoAlimentoService;
import com.biofitlab.app.diete.dto.AlternativaAlimentoResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@Slf4j
@RequestMapping("/api/v1/diete/pasto-alimenti")
public class PastoAlimentoController {

    private final PastoAlimentoService pastoAlimentoService;

    public PastoAlimentoController(PastoAlimentoService pastoAlimentoService) {
        this.pastoAlimentoService = pastoAlimentoService;
    }

    @GetMapping("/{id}/alternative")
    public ResponseEntity<List<AlternativaAlimentoResponse>> calcolaAlternative(@PathVariable Long id) {
        log.info("chiamata GET ../api/v1/diete/pasto-alimenti/{id}/alternative a calcolaAlternative ricevuta per alimento: {}", id);
        return ResponseEntity.ok(pastoAlimentoService.calcolaAlternative(id));
    }
}