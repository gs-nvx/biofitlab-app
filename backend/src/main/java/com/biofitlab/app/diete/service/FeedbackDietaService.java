package com.biofitlab.app.diete.service;

import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.diete.repository.FeedbackDietaRepository;
import com.biofitlab.app.diete.dto.FeedbackDietaRequest;
import com.biofitlab.app.diete.dto.FeedbackDietaResponse;
import com.biofitlab.app.diete.entity.FeedbackDietaEntity;
import com.biofitlab.app.diete.entity.GiornoPianoEntity;
import com.biofitlab.app.diete.entity.PastoEntity;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;


@Service
public class FeedbackDietaService {

    private final FeedbackDietaRepository feedbackRepository;
    private final ClienteRepository clienteRepository;

    public FeedbackDietaService(FeedbackDietaRepository feedbackRepository, ClienteRepository clienteRepository) {
        this.feedbackRepository = feedbackRepository;
        this.clienteRepository = clienteRepository;
    }

    public FeedbackDietaResponse creaFeedback(String emailUtente, FeedbackDietaRequest request) {
        if (request.pastoId() == null && request.giornoId() == null) {
            throw new IllegalArgumentException("Il feedback deve riferirsi a un pasto o a un giorno");
        }

        ClienteEntity cliente = clienteRepository.findByUtenteEmail(emailUtente)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));

        FeedbackDietaEntity.FeedbackDietaEntityBuilder builder = FeedbackDietaEntity.builder()
                .cliente(cliente)
                .testo(request.testo())
                .valutazione(request.valutazione())
                .data(LocalDateTime.now());

        if (request.pastoId() != null) {
            PastoEntity ref = new PastoEntity();
            ref.setId(request.pastoId());
            builder.pasto(ref);
        }
        if (request.giornoId() != null) {
            GiornoPianoEntity ref = new GiornoPianoEntity();
            ref.setId(request.giornoId());
            builder.giorno(ref);
        }

        return toResponse(feedbackRepository.save(builder.build()));
    }

    public PageResponse<FeedbackDietaResponse> listaFeedbackCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(feedbackRepository.findByClienteId(clienteId, pageable).map(this::toResponse));
    }

    private FeedbackDietaResponse toResponse(FeedbackDietaEntity f) {
        return new FeedbackDietaResponse(
                f.getId(),
                f.getPasto() != null ? f.getPasto().getId() : null,
                f.getGiorno() != null ? f.getGiorno().getId() : null,
                f.getTesto(),
                f.getValutazione(),
                f.getData()
        );
    }
}