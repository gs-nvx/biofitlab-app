package com.biofitlab.app.allenamenti.service;

import com.biofitlab.app.allenamenti.dto.FeedbackAllenamentoRequest;
import com.biofitlab.app.allenamenti.dto.FeedbackAllenamentoResponse;
import com.biofitlab.app.allenamenti.entity.EsercizioGiornoEntity;
import com.biofitlab.app.allenamenti.entity.FeedbackAllenamentoEntity;
import com.biofitlab.app.allenamenti.entity.GiornoAllenamentoEntity;
import com.biofitlab.app.allenamenti.repository.FeedbackAllenamentoRepository;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class FeedbackAllenamentoService {

    private final FeedbackAllenamentoRepository feedbackRepository;
    private final ClienteRepository clienteRepository;

    public FeedbackAllenamentoService(FeedbackAllenamentoRepository feedbackRepository,
                                      ClienteRepository clienteRepository) {
        this.feedbackRepository = feedbackRepository;
        this.clienteRepository = clienteRepository;
    }

    public FeedbackAllenamentoResponse creaFeedback(String emailUtente, FeedbackAllenamentoRequest request) {
        if (request.esercizioGiornoId() == null && request.giornoId() == null) {
            throw new IllegalArgumentException("Il feedback deve riferirsi a un esercizio o a un giorno");
        }

        ClienteEntity cliente = clienteRepository.findByUtenteEmail(emailUtente)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));

        FeedbackAllenamentoEntity.FeedbackAllenamentoEntityBuilder builder = FeedbackAllenamentoEntity.builder()
                .cliente(cliente)
                .testo(request.testo())
                .rpePercepito(request.rpePercepito())
                .caricoEffettivo(request.caricoEffettivo())
                .data(LocalDateTime.now());

        if (request.esercizioGiornoId() != null) {
            EsercizioGiornoEntity ref = new EsercizioGiornoEntity();
            ref.setId(request.esercizioGiornoId());
            builder.esercizioGiorno(ref);
        }
        if (request.giornoId() != null) {
            GiornoAllenamentoEntity ref = new GiornoAllenamentoEntity();
            ref.setId(request.giornoId());
            builder.giorno(ref);
        }

        return toResponse(feedbackRepository.save(builder.build()));
    }

    public PageResponse<FeedbackAllenamentoResponse> listaFeedbackCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(feedbackRepository.findByClienteId(clienteId, pageable).map(this::toResponse));
    }

    private FeedbackAllenamentoResponse toResponse(FeedbackAllenamentoEntity f) {
        return new FeedbackAllenamentoResponse(
                f.getId(),
                f.getEsercizioGiorno() != null ? f.getEsercizioGiorno().getId() : null,
                f.getGiorno() != null ? f.getGiorno().getId() : null,
                f.getTesto(),
                f.getRpePercepito(),
                f.getCaricoEffettivo(),
                f.getData()
        );
    }
}