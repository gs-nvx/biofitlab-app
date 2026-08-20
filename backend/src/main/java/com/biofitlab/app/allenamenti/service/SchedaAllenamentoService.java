package com.biofitlab.app.allenamenti.service;

import com.biofitlab.app.allenamenti.dto.*;
import com.biofitlab.app.allenamenti.entity.*;
import com.biofitlab.app.allenamenti.repository.EsercizioRepository;
import com.biofitlab.app.allenamenti.repository.SchedaAllenamentoRepository;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SchedaAllenamentoService {

    private final SchedaAllenamentoRepository schedaRepository;
    private final ClienteRepository clienteRepository;
    private final EsercizioRepository esercizioRepository;

    public SchedaAllenamentoService(SchedaAllenamentoRepository schedaRepository,
                                    ClienteRepository clienteRepository,
                                    EsercizioRepository esercizioRepository) {
        this.schedaRepository = schedaRepository;
        this.clienteRepository = clienteRepository;
        this.esercizioRepository = esercizioRepository;
    }

    @Transactional
    public SchedaAllenamentoResponse creaScheda(SchedaAllenamentoRequest request) {
        ClienteEntity cliente = null;
        if (request.template()) {
            if (request.clienteId() != null) {
                throw new IllegalArgumentException("Un template non puo' essere associato a un cliente");
            }
        } else {
            if (request.clienteId() == null) {
                throw new IllegalArgumentException("clienteId obbligatorio per una scheda non-template");
            }
            cliente = clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()));
        }

        SchedaAllenamentoEntity scheda = SchedaAllenamentoEntity.builder()
                .cliente(cliente)
                .nome(request.nome())
                .dataInizio(request.dataInizio())
                .dataFine(request.dataFine())
                .noteGenerali(request.noteGenerali())
                .stato(request.stato())
                .isTemplate(request.template())
                .build();

        applicaGiorni(scheda, request.giorni());

        return toResponse(schedaRepository.save(scheda));
    }


    @Transactional
    public SchedaAllenamentoResponse aggiornaScheda(Long id, SchedaAllenamentoRequest request) {
        SchedaAllenamentoEntity scheda = schedaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scheda non trovata: " + id));

        scheda.setNome(request.nome());
        scheda.setDataInizio(request.dataInizio());
        scheda.setDataFine(request.dataFine());
        scheda.setNoteGenerali(request.noteGenerali());
        scheda.setStato(request.stato());

        // Replace completo dei giorni/esercizi: nessuno storico versioni in v1.
        scheda.getGiorni().clear();
        applicaGiorni(scheda, request.giorni());

        return toResponse(schedaRepository.save(scheda));
    }

    @Transactional
    public SchedaAllenamentoResponse duplicaScheda(Long sorgenteId, DuplicaSchedaRequest request) {
        SchedaAllenamentoEntity sorgente = schedaRepository.findById(sorgenteId)
                .orElseThrow(() -> new ResourceNotFoundException("Scheda non trovata: " + sorgenteId));

        ClienteEntity clienteDestinazione;
        if (request.clienteId() != null) {
            clienteDestinazione = clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()));
        } else if (sorgente.getCliente() != null) {
            clienteDestinazione = sorgente.getCliente();
        } else {
            throw new IllegalArgumentException("clienteId obbligatorio: la scheda sorgente e' un template");
        }

        SchedaAllenamentoEntity copia = SchedaAllenamentoEntity.builder()
                .cliente(clienteDestinazione)
                .nome(request.nome() != null ? request.nome() : sorgente.getNome() + " (copia)")
                .noteGenerali(sorgente.getNoteGenerali())
                .stato(StatoScheda.ATTIVA)
                .isTemplate(false)
                .build();
        // dataInizio/dataFine intenzionalmente non copiate: sono specifiche del periodo,
        // l'admin le imposta con un successivo PUT sulla nuova scheda.

        for (GiornoAllenamentoEntity giornoOrig : sorgente.getGiorni()) {
            GiornoAllenamentoEntity giornoCopia = GiornoAllenamentoEntity.builder()
                    .scheda(copia)
                    .nomeGiorno(giornoOrig.getNomeGiorno())
                    .giornoSettimana(giornoOrig.getGiornoSettimana())
                    .build();

            for (EsercizioGiornoEntity esOrig : giornoOrig.getEsercizi()) {
                EsercizioGiornoEntity esCopia = EsercizioGiornoEntity.builder()
                        .giorno(giornoCopia)
                        .esercizio(esOrig.getEsercizio())
                        .ordine(esOrig.getOrdine())
                        .serie(esOrig.getSerie())
                        .ripetizioni(esOrig.getRipetizioni())
                        .caricoKg(esOrig.getCaricoKg())
                        .tempoRiposoSecondi(esOrig.getTempoRiposoSecondi())
                        .noteAdmin(esOrig.getNoteAdmin())
                        .build();
                giornoCopia.getEsercizi().add(esCopia);
            }

            copia.getGiorni().add(giornoCopia);
        }

        return toResponse(schedaRepository.save(copia));
    }

    public PageResponse<SchedaAllenamentoSummary> listaTemplate(Pageable pageable) {
        return PageResponse.from(schedaRepository.findByIsTemplateTrue(pageable).map(this::toSummary));
    }

    @Transactional(readOnly = true)
    public SchedaAllenamentoResponse getScheda(Long id) {
        SchedaAllenamentoEntity scheda = schedaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scheda non trovata: " + id));
        return toResponse(scheda);
    }

    @Transactional(readOnly = true)
    public SchedaAllenamentoResponse getSchedaCorrenteDelCliente(String emailUtente) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(emailUtente)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));

        SchedaAllenamentoEntity scheda = schedaRepository.findCorrenteByClienteId(cliente.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Nessuna scheda attiva per il cliente corrente"));

        return toResponse(scheda);
    }

    public PageResponse<SchedaAllenamentoSummary> listaSchedeCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(
                schedaRepository.findByClienteId(clienteId, pageable).map(this::toSummary)
        );
    }

    // --- helper privati ---

    private void applicaGiorni(SchedaAllenamentoEntity scheda, List<GiornoAllenamentoRequest> giorniRequest) {
        if (giorniRequest == null) {
            return;
        }
        for (GiornoAllenamentoRequest giornoReq : giorniRequest) {
            GiornoAllenamentoEntity giorno = GiornoAllenamentoEntity.builder()
                    .scheda(scheda)
                    .nomeGiorno(giornoReq.nomeGiorno())
                    .giornoSettimana(giornoReq.giornoSettimana())
                    .build();

            if (giornoReq.esercizi() != null) {
                for (EsercizioGiornoRequest esReq : giornoReq.esercizi()) {
                    EsercizioEntity esercizio = esercizioRepository.findById(esReq.esercizioId())
                            .orElseThrow(() -> new ResourceNotFoundException("Esercizio non trovato: " + esReq.esercizioId()));

                    EsercizioGiornoEntity esGiorno = EsercizioGiornoEntity.builder()
                            .giorno(giorno)
                            .esercizio(esercizio)
                            .ordine(esReq.ordine())
                            .serie(esReq.serie())
                            .ripetizioni(esReq.ripetizioni())
                            .caricoKg(esReq.caricoKg())
                            .tempoRiposoSecondi(esReq.tempoRiposoSecondi())
                            .noteAdmin(esReq.noteAdmin())
                            .progressioneAutomatica(esReq.progressioneAutomatica())
                            .incrementoKg(esReq.incrementoKg())
                            .build();

                    giorno.getEsercizi().add(esGiorno);
                }
            }

            scheda.getGiorni().add(giorno);
        }
    }

    private SchedaAllenamentoResponse toResponse(SchedaAllenamentoEntity scheda) {
        List<GiornoAllenamentoResponse> giorni = scheda.getGiorni().stream()
                .map(g -> new GiornoAllenamentoResponse(
                        g.getId(),
                        g.getNomeGiorno(),
                        g.getGiornoSettimana(),
                        g.getEsercizi().stream()
                                .map(e -> new EsercizioGiornoResponse(
                                        e.getId(),
                                        e.getEsercizio().getId(),
                                        e.getEsercizio().getNome(),
                                        e.getOrdine(),
                                        e.getSerie(),
                                        e.getRipetizioni(),
                                        e.getCaricoKg(),
                                        e.getTempoRiposoSecondi(),
                                        e.getNoteAdmin(),
                                        e.isProgressioneAutomatica(),
                                        e.getIncrementoKg()
                                ))
                                .toList()
                ))
                .toList();
        Long clienteIdResponse = null;
        if(scheda.getCliente()!=null)
            clienteIdResponse = scheda.getCliente().getId();

        return new SchedaAllenamentoResponse(
                scheda.getId(),
                clienteIdResponse,
                scheda.getNome(),
                scheda.getDataInizio(),
                scheda.getDataFine(),
                scheda.getNoteGenerali(),
                scheda.getStato(),
                scheda.isTemplate(),
                giorni
        );
    }

    private SchedaAllenamentoSummary toSummary(SchedaAllenamentoEntity scheda) {
        return new SchedaAllenamentoSummary(
                scheda.getId(), scheda.getNome(), scheda.getDataInizio(), scheda.getDataFine(), scheda.getStato(), scheda.isTemplate()
        );
    }
}