package com.biofitlab.app.gestionale.service;

import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.TipoConsumoPacchetto;
import com.biofitlab.app.gestionale.dto.PacchettoRequest;
import com.biofitlab.app.gestionale.dto.PacchettoResponse;
import com.biofitlab.app.gestionale.entity.PacchettoEntity;
import com.biofitlab.app.gestionale.repository.PacchettoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PacchettoService {

    private final PacchettoRepository pacchettoRepository;

    public PacchettoService(PacchettoRepository pacchettoRepository) {
        this.pacchettoRepository = pacchettoRepository;
    }

    public PacchettoResponse creaPacchetto(PacchettoRequest request) {
        validaCoerenzaTipoConsumo(request);

        PacchettoEntity pacchetto = PacchettoEntity.builder()
                .nome(request.nome())
                .descrizione(request.descrizione())
                .prezzoListino(request.prezzoListino())
                .diciturafattura(request.diciturafattura())
                .tipoConsumo(request.tipoConsumo())
                .numeroIncontriInclusi(request.numeroIncontriInclusi())
                .durataMesi(request.durataMesi())
                .build();

        return toResponse(pacchettoRepository.save(pacchetto));
    }

    public PacchettoResponse aggiornaPacchetto(Long id, PacchettoRequest request) {
        validaCoerenzaTipoConsumo(request);

        PacchettoEntity pacchetto = pacchettoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pacchetto non trovato: " + id));

        pacchetto.setNome(request.nome());
        pacchetto.setDescrizione(request.descrizione());
        pacchetto.setPrezzoListino(request.prezzoListino());
        pacchetto.setDiciturafattura(request.diciturafattura());
        pacchetto.setTipoConsumo(request.tipoConsumo());
        pacchetto.setNumeroIncontriInclusi(request.numeroIncontriInclusi());
        pacchetto.setDurataMesi(request.durataMesi());

        pacchettoRepository.save(pacchetto);

        return toResponse(pacchetto);
    }

    public List<PacchettoResponse> listaPacchetti() {
        // Catalogo di riferimento, poche voci attese: niente paginazione necessaria.
        return pacchettoRepository.findAll().stream().map(this::toResponse).toList();
    }

    private void validaCoerenzaTipoConsumo(PacchettoRequest request) {
        if (request.tipoConsumo() == TipoConsumoPacchetto.A_INCONTRI && request.numeroIncontriInclusi() == null) {
            throw new IllegalArgumentException("numeroIncontriInclusi obbligatorio per un pacchetto A_INCONTRI");
        }
        if (request.tipoConsumo() == TipoConsumoPacchetto.A_DURATA && request.durataMesi() == null) {
            throw new IllegalArgumentException("durataMesi obbligatorio per un pacchetto A_DURATA");
        }
    }

    private PacchettoResponse toResponse(PacchettoEntity p) {
        return new PacchettoResponse(
                p.getId(), p.getNome(), p.getDescrizione(), p.getPrezzoListino(),
                p.getDiciturafattura(), p.getTipoConsumo(), p.getNumeroIncontriInclusi(), p.getDurataMesi()
        );
    }
}