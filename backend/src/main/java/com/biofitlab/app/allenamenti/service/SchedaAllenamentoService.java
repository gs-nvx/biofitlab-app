package com.biofitlab.app.allenamenti.service;

import com.biofitlab.app.allenamenti.dto.*;
import com.biofitlab.app.allenamenti.entity.EsercizioEntity;
import com.biofitlab.app.allenamenti.entity.EsercizioGiornoEntity;
import com.biofitlab.app.allenamenti.entity.GiornoAllenamentoEntity;
import com.biofitlab.app.allenamenti.entity.SchedaAllenamentoEntity;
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
        ClienteEntity cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()));

        SchedaAllenamentoEntity scheda = SchedaAllenamentoEntity.builder()
                .cliente(cliente)
                .nome(request.nome())
                .dataInizio(request.dataInizio())
                .dataFine(request.dataFine())
                .noteGenerali(request.noteGenerali())
                .stato(request.stato())
                .build();

        applicaGiorni(scheda, request.giorni());

        SchedaAllenamentoEntity salvata = schedaRepository.save(scheda);
        return toResponse(salvata);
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
                                        e.getNoteAdmin()
                                ))
                                .toList()
                ))
                .toList();

        return new SchedaAllenamentoResponse(
                scheda.getId(),
                scheda.getCliente().getId(),
                scheda.getNome(),
                scheda.getDataInizio(),
                scheda.getDataFine(),
                scheda.getNoteGenerali(),
                scheda.getStato(),
                giorni
        );
    }

    private SchedaAllenamentoSummary toSummary(SchedaAllenamentoEntity scheda) {
        return new SchedaAllenamentoSummary(
                scheda.getId(), scheda.getNome(), scheda.getDataInizio(), scheda.getDataFine(), scheda.getStato()
        );
    }
}