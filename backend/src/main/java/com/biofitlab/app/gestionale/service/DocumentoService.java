package com.biofitlab.app.gestionale.service;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.StatoPagamento;
import com.biofitlab.app.gestionale.dto.*;
import com.biofitlab.app.gestionale.entity.AcquistoPacchettoEntity;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.entity.DocumentoEntity;
import com.biofitlab.app.gestionale.entity.DocumentoRigaEntity;
import com.biofitlab.app.gestionale.repository.AcquistoPacchettoRepository;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import com.biofitlab.app.gestionale.repository.DocumentoRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class DocumentoService {

    // Soglia normativa attuale per l'esenzione da marca da bollo su operazioni esenti IVA.
    private static final BigDecimal SOGLIA_BOLLO = new BigDecimal("77.47");
    private static final BigDecimal IMPORTO_BOLLO = new BigDecimal("2.00");
    private static final BigDecimal PERCENTUALE_ENPAB = new BigDecimal("0.04");

    private final DocumentoRepository documentoRepository;
    private final ClienteRepository clienteRepository;
    private final AcquistoPacchettoRepository acquistoRepository;

    public DocumentoService(DocumentoRepository documentoRepository,
                            ClienteRepository clienteRepository,
                            AcquistoPacchettoRepository acquistoRepository) {
        this.documentoRepository = documentoRepository;
        this.clienteRepository = clienteRepository;
        this.acquistoRepository = acquistoRepository;
    }

    @Transactional
    public DocumentoResponse creaDocumento(DocumentoRequest request) {
        if (!request.regimeForfettario() && request.aliquotaIva() == null) {
            throw new IllegalArgumentException("aliquotaIva obbligatoria quando regimeForfettario e' false");
        }

        ClienteEntity cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()));

        DocumentoEntity documento = DocumentoEntity.builder()
                .cliente(cliente)
                .dataEmissione(request.dataEmissione())
                .regimeForfettario(request.regimeForfettario())
                .applicaEnpab(request.applicaEnpab())
                .aliquotaIva(request.regimeForfettario() ? null : request.aliquotaIva())
                .statoPagamento(StatoPagamento.NON_PAGATA)
                .noteAdmin(request.noteAdmin())
                .build();

        BigDecimal imponibile = BigDecimal.ZERO;

        for (DocumentoRigaRequest rigaReq : request.righe()) {
            AcquistoPacchettoEntity acquisto = acquistoRepository.findById(rigaReq.acquistoPacchettoId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Acquisto non trovato: " + rigaReq.acquistoPacchettoId()));

            if (!acquisto.getCliente().getId().equals(cliente.getId())) {
                throw new IllegalArgumentException(
                        "L'acquisto " + acquisto.getId() + " non appartiene al cliente indicato");
            }

            DocumentoRigaEntity riga = DocumentoRigaEntity.builder()
                    .documento(documento)
                    .acquistoPacchetto(acquisto)
                    .descrizione(rigaReq.descrizione())
                    .importo(rigaReq.importo())
                    .build();

            documento.getRighe().add(riga);
            imponibile = imponibile.add(rigaReq.importo());
        }

        applicaCalcoloFiscale(documento, imponibile);

        int anno = request.dataEmissione().getYear();
        int prossimoNumero = documentoRepository.findMaxNumeroByAnno(anno) + 1;
        documento.setNumero(prossimoNumero);
        documento.setAnno(anno);

        DocumentoEntity salvato = documentoRepository.save(documento);
        return toResponse(salvato);
    }

    private void applicaCalcoloFiscale(DocumentoEntity documento, BigDecimal imponibile) {
        BigDecimal cassaEnpab = documento.isApplicaEnpab()
                ? imponibile.multiply(PERCENTUALE_ENPAB).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        BigDecimal baseIva = imponibile.add(cassaEnpab);

        BigDecimal iva = documento.isRegimeForfettario()
                ? BigDecimal.ZERO
                : baseIva.multiply(documento.getAliquotaIva())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal totaleAnteBollo = baseIva.add(iva);

        BigDecimal bollo = (documento.isRegimeForfettario() && totaleAnteBollo.compareTo(SOGLIA_BOLLO) > 0)
                ? IMPORTO_BOLLO
                : BigDecimal.ZERO;

        documento.setImponibile(imponibile.setScale(2, RoundingMode.HALF_UP));
        documento.setCassaEnpab(cassaEnpab);
        documento.setIva(iva);
        documento.setBollo(bollo);
        documento.setTotale(totaleAnteBollo.add(bollo).setScale(2, RoundingMode.HALF_UP));
    }

    @Transactional
    public DocumentoResponse aggiornaStatoPagamento(Long id, StatoPagamento nuovoStato) {
        DocumentoEntity documento = documentoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Documento non trovato: " + id));
        documento.setStatoPagamento(nuovoStato);
        return toResponse(documento);
    }

    @Transactional(readOnly = true)
    public DocumentoResponse getDocumento(Long id) {
        DocumentoEntity documento = documentoRepository.findByIdWithRighe(id)
                .orElseThrow(() -> new ResourceNotFoundException("Documento non trovato: " + id));
        return toResponse(documento);
    }

    public PageResponse<DocumentoSummary> cercaDocumenti(Long clienteId, StatoPagamento statoPagamento,
                                                         Integer anno, LocalDate dataDa, LocalDate dataA,
                                                         Pageable pageable) {
        return PageResponse.from(
                documentoRepository.search(clienteId, statoPagamento, anno, dataDa, dataA, pageable)
                        .map(this::toSummary)
        );
    }

    List<AcquistoPacchettoEntity> caricaRigheDocumento(Long documentoId) {
        // usato internamente dal servizio PDF; non esposto come endpoint pubblico
        return documentoRepository.findByIdWithRighe(documentoId)
                .map(d -> d.getRighe().stream().map(DocumentoRigaEntity::getAcquistoPacchetto).toList())
                .orElseThrow(() -> new ResourceNotFoundException("Documento non trovato: " + documentoId));
    }

    private DocumentoResponse toResponse(DocumentoEntity d) {
        List<DocumentoRigaResponse> righe = d.getRighe().stream()
                .map(r -> new DocumentoRigaResponse(
                        r.getId(),
                        r.getAcquistoPacchetto().getId(),
                        r.getAcquistoPacchetto().getPacchetto().getNome(),
                        r.getDescrizione(),
                        r.getImporto()
                ))
                .toList();

        return new DocumentoResponse(
                d.getId(),
                formattaNumeroProgressivo(d),
                d.getCliente().getId(),
                d.getDataEmissione(),
                d.isRegimeForfettario(),
                d.isApplicaEnpab(),
                d.getAliquotaIva(),
                d.getImponibile(),
                d.getCassaEnpab(),
                d.getIva(),
                d.getBollo(),
                d.getTotale(),
                d.getStatoPagamento(),
                d.getNoteAdmin(),
                righe
        );
    }

    private DocumentoSummary toSummary(DocumentoEntity d) {
        return new DocumentoSummary(
                d.getId(), formattaNumeroProgressivo(d), d.getCliente().getId(),
                d.getDataEmissione(), d.getTotale(), d.getStatoPagamento()
        );
    }

    private String formattaNumeroProgressivo(DocumentoEntity d) {
        return d.getNumero() + "/" + d.getAnno();
    }
}