package com.biofitlab.app.diete.service;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.diete.repository.AlimentoRepository;
import com.biofitlab.app.diete.repository.PianoAlimentareRepository;
import com.biofitlab.app.diete.dto.*;
import com.biofitlab.app.diete.entity.*;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PianoAlimentareService {

    private final PianoAlimentareRepository pianoRepository;
    private final ClienteRepository clienteRepository;
    private final AlimentoRepository alimentoRepository;

    public PianoAlimentareService(PianoAlimentareRepository pianoRepository,
                                  ClienteRepository clienteRepository,
                                  AlimentoRepository alimentoRepository) {
        this.pianoRepository = pianoRepository;
        this.clienteRepository = clienteRepository;
        this.alimentoRepository = alimentoRepository;
    }

    @Transactional
    public PianoAlimentareResponse creaPiano(PianoAlimentareRequest request) {
        ClienteEntity cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()));

        PianoAlimentareEntity piano = PianoAlimentareEntity.builder()
                .cliente(cliente)
                .nome(request.nome())
                .dataInizio(request.dataInizio())
                .dataFine(request.dataFine())
                .noteGenerali(request.noteGenerali())
                .stato(request.stato())
                .build();

        applicaGiorni(piano, request.giorni());

        return toResponse(pianoRepository.save(piano));
    }

    @Transactional
    public PianoAlimentareResponse aggiornaPiano(Long id, PianoAlimentareRequest request) {
        PianoAlimentareEntity piano = pianoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Piano non trovato: " + id));

        piano.setNome(request.nome());
        piano.setDataInizio(request.dataInizio());
        piano.setDataFine(request.dataFine());
        piano.setNoteGenerali(request.noteGenerali());
        piano.setStato(request.stato());

        // Replace completo: nessuno storico versioni in v1, come per le schede allenamento.
        piano.getGiorni().clear();
        applicaGiorni(piano, request.giorni());

        return toResponse(pianoRepository.save(piano));
    }

    @Transactional(readOnly = true)
    public PianoAlimentareResponse getPiano(Long id) {
        PianoAlimentareEntity piano = pianoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Piano non trovato: " + id));
        return toResponse(piano);
    }

    @Transactional(readOnly = true)
    public PianoAlimentareResponse getPianoCorrenteDelCliente(String emailUtente) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(emailUtente)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));

        PianoAlimentareEntity piano = pianoRepository.findCorrenteByClienteId(cliente.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Nessun piano attivo per il cliente corrente"));

        return toResponse(piano);
    }

    public PageResponse<PianoAlimentareSummary> listaPianiCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(
                pianoRepository.findByClienteId(clienteId, pageable).map(this::toSummary)
        );
    }

    // --- helper privati ---

    private void applicaGiorni(PianoAlimentareEntity piano, List<GiornoPianoRequest> giorniRequest) {
        if (giorniRequest == null) {
            return;
        }
        for (GiornoPianoRequest giornoReq : giorniRequest) {
            GiornoPianoEntity giorno = GiornoPianoEntity.builder()
                    .piano(piano)
                    .giornoSettimana(giornoReq.giornoSettimana())
                    .noteGiorno(giornoReq.noteGiorno())
                    .build();

            if (giornoReq.pasti() != null) {
                for (PastoRequest pastoReq : giornoReq.pasti()) {
                    PastoEntity pasto = PastoEntity.builder()
                            .giorno(giorno)
                            .tipoPasto(pastoReq.tipoPasto())
                            .ordine(pastoReq.ordine())
                            .build();

                    if (pastoReq.alimenti() != null) {
                        for (PastoAlimentoRequest paReq : pastoReq.alimenti()) {
                            AlimentoEntity alimento = alimentoRepository.findById(paReq.alimentoId())
                                    .orElseThrow(() -> new ResourceNotFoundException("Alimento non trovato: " + paReq.alimentoId()));

                            PastoAlimentoEntity pastoAlimento = PastoAlimentoEntity.builder()
                                    .pasto(pasto)
                                    .alimento(alimento)
                                    .quantita(paReq.quantita())
                                    .build();

                            pasto.getAlimenti().add(pastoAlimento);
                        }
                    }

                    giorno.getPasti().add(pasto);
                }
            }

            piano.getGiorni().add(giorno);
        }
    }

    private PianoAlimentareResponse toResponse(PianoAlimentareEntity piano) {
        List<GiornoPianoResponse> giorni = piano.getGiorni().stream()
                .map(g -> new GiornoPianoResponse(
                        g.getId(),
                        g.getGiornoSettimana(),
                        g.getNoteGiorno(),
                        g.getPasti().stream()
                                .map(p -> new PastoResponse(
                                        p.getId(),
                                        p.getTipoPasto(),
                                        p.getOrdine(),
                                        p.getAlimenti().stream()
                                                .map(pa -> new PastoAlimentoResponse(
                                                        pa.getId(),
                                                        pa.getAlimento().getId(),
                                                        pa.getAlimento().getNome(),
                                                        pa.getQuantita()
                                                ))
                                                .toList()
                                ))
                                .toList()
                ))
                .toList();

        return new PianoAlimentareResponse(
                piano.getId(), piano.getCliente().getId(), piano.getNome(),
                piano.getDataInizio(), piano.getDataFine(), piano.getNoteGenerali(),
                piano.getStato(), giorni
        );
    }

    private PianoAlimentareSummary toSummary(PianoAlimentareEntity piano) {
        return new PianoAlimentareSummary(
                piano.getId(), piano.getNome(), piano.getDataInizio(), piano.getDataFine(), piano.getStato()
        );
    }
}