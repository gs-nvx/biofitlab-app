package com.biofitlab.app.gestionale.controller;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.gestionale.entity.StatoPagamento;
import com.biofitlab.app.gestionale.dto.DocumentoRequest;
import com.biofitlab.app.gestionale.dto.DocumentoResponse;
import com.biofitlab.app.gestionale.dto.DocumentoSummary;
import com.biofitlab.app.gestionale.dto.StatoPagamentoRequest;
import com.biofitlab.app.gestionale.service.DocumentoService;
import com.biofitlab.app.gestionale.service.FatturaPdfService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/gestionale/documenti")
public class DocumentoController {

    private final DocumentoService documentoService;
    private final FatturaPdfService fatturaPdfService;

    public DocumentoController(DocumentoService documentoService, FatturaPdfService fatturaPdfService) {
        this.documentoService = documentoService;
        this.fatturaPdfService = fatturaPdfService;
    }

    @PostMapping
    public ResponseEntity<DocumentoResponse> creaDocumento(@Valid @RequestBody DocumentoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentoService.creaDocumento(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DocumentoResponse> getDocumento(@PathVariable Long id) {
        return ResponseEntity.ok(documentoService.getDocumento(id));
    }

    @GetMapping
    public ResponseEntity<PageResponse<DocumentoSummary>> cercaDocumenti(
            @RequestParam(required = false) Long clienteId,
            @RequestParam(required = false) StatoPagamento statoPagamento,
            @RequestParam(required = false) Integer anno,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataDa,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataA,
            @PageableDefault(size = 20, sort = "dataEmissione", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(documentoService.cercaDocumenti(clienteId, statoPagamento, anno, dataDa, dataA, pageable));
    }

    @PutMapping("/{id}/pagamento")
    public ResponseEntity<DocumentoResponse> aggiornaStatoPagamento(@PathVariable Long id,
                                                                    @Valid @RequestBody StatoPagamentoRequest request) {
        return ResponseEntity.ok(documentoService.aggiornaStatoPagamento(id, request.statoPagamento()));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> scaricaPdf(@PathVariable Long id) {
        byte[] pdf = fatturaPdfService.generaPdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=fattura-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}