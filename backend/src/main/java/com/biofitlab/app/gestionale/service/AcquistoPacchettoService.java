package com.biofitlab.app.gestionale.service;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.StatoAcquisto;
import com.biofitlab.app.gestionale.dto.AcquistoPacchettoRequest;
import com.biofitlab.app.gestionale.dto.AcquistoPacchettoResponse;
import com.biofitlab.app.gestionale.entity.AcquistoPacchettoEntity;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.entity.PacchettoEntity;
import com.biofitlab.app.gestionale.repository.AcquistoPacchettoRepository;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import com.biofitlab.app.gestionale.repository.PacchettoRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class AcquistoPacchettoService {

    private final AcquistoPacchettoRepository acquistoRepository;
    private final ClienteRepository clienteRepository;
    private final PacchettoRepository pacchettoRepository;

    public AcquistoPacchettoService(AcquistoPacchettoRepository acquistoRepository,
                                    ClienteRepository clienteRepository,
                                    PacchettoRepository pacchettoRepository) {
        this.acquistoRepository = acquistoRepository;
        this.clienteRepository = clienteRepository;
        this.pacchettoRepository = pacchettoRepository;
    }

    public AcquistoPacchettoResponse creaAcquisto(AcquistoPacchettoRequest request) {
        ClienteEntity cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()));

        PacchettoEntity pacchetto = pacchettoRepository.findById(request.pacchettoId())
                .orElseThrow(() -> new ResourceNotFoundException("Pacchetto non trovato: " + request.pacchettoId()));

        AcquistoPacchettoEntity.AcquistoPacchettoEntityBuilder builder = AcquistoPacchettoEntity.builder()
                .cliente(cliente)
                .pacchetto(pacchetto)
                .prezzoPattuito(request.prezzoPattuito())
                .dataAcquisto(request.dataAcquisto())
                .stato(StatoAcquisto.ATTIVO);

        switch (pacchetto.getTipoConsumo()) {
            case A_INCONTRI -> builder.incontriResidui(pacchetto.getNumeroIncontriInclusi());
            case INCONTRO_SINGOLO -> builder.incontriResidui(1);
            case A_DURATA -> builder.dataScadenza(request.dataAcquisto().plusMonths(pacchetto.getDurataMesi()));
        }

        return toResponse(acquistoRepository.save(builder.build()));
    }

    public AcquistoPacchettoResponse segnaIncontroEffettuato(Long acquistoId) {
        AcquistoPacchettoEntity acquisto = findEntity(acquistoId);

        if (acquisto.getIncontriResidui() == null) {
            throw new IllegalArgumentException("Questo acquisto non prevede un conteggio incontri");
        }
        if (acquisto.getStato() == StatoAcquisto.ANNULLATO) {
            throw new IllegalArgumentException("Acquisto annullato: impossibile registrare incontri");
        }
        if (acquisto.getIncontriResidui() <= 0) {
            throw new IllegalArgumentException("Nessun incontro residuo su questo acquisto");
        }

        acquisto.setIncontriResidui(acquisto.getIncontriResidui() - 1);

        return toResponse(acquisto);
    }

    public AcquistoPacchettoResponse annullaAcquisto(Long acquistoId) {
        AcquistoPacchettoEntity acquisto = findEntity(acquistoId);
        acquisto.setStato(StatoAcquisto.ANNULLATO);
        return toResponse(acquisto);
    }

    public PageResponse<AcquistoPacchettoResponse> listaAcquistiCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(acquistoRepository.findByClienteId(clienteId, pageable).map(this::toResponse));
    }

    private AcquistoPacchettoEntity findEntity(Long id) {
        return acquistoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Acquisto non trovato: " + id));
    }

    private AcquistoPacchettoResponse toResponse(AcquistoPacchettoEntity a) {
        return new AcquistoPacchettoResponse(
                a.getId(),
                a.getCliente().getId(),
                a.getPacchetto().getId(),
                a.getPacchetto().getNome(),
                a.getPacchetto().getTipoConsumo(),
                a.getPrezzoPattuito(),
                a.getDataAcquisto(),
                a.getIncontriResidui(),
                a.getDataScadenza(),
                calcolaStatoEffettivo(a)
        );
    }

    private StatoAcquisto calcolaStatoEffettivo(AcquistoPacchettoEntity a) {
        if (a.getStato() == StatoAcquisto.ANNULLATO) {
            return StatoAcquisto.ANNULLATO;
        }

        boolean incontriEsauriti = a.getIncontriResidui() != null && a.getIncontriResidui() <= 0;
        boolean durataScaduta = a.getDataScadenza() != null && a.getDataScadenza().isBefore(LocalDate.now());

        if (incontriEsauriti || durataScaduta) {
            return StatoAcquisto.TERMINATO;
        }

        return StatoAcquisto.ATTIVO;
    }

    public List<AcquistoPacchettoResponse> listaNonFatturati(Long clienteId) {
        return acquistoRepository.findNonFatturatiByClienteId(clienteId).stream()
                .map(this::toResponse)
                .toList();
    }
}