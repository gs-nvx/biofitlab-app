package com.biofitlab.app.allenamenti.service;

import com.biofitlab.app.allenamenti.dto.FeedbackAllenamentoRequest;
import com.biofitlab.app.allenamenti.dto.FeedbackAllenamentoResponse;
import com.biofitlab.app.allenamenti.entity.EsercizioGiornoEntity;
import com.biofitlab.app.allenamenti.entity.FeedbackAllenamentoEntity;
import com.biofitlab.app.allenamenti.entity.GiornoAllenamentoEntity;
import com.biofitlab.app.allenamenti.repository.EsercizioGiornoRepository;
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

    // RPE (scala 1-10) sotto/uguale al quale si considera l'esecuzione non massimale,
    // quindi idonea a un incremento automatico del carico alla prossima sessione.
    // Valore di partenza, facilmente regolabile se il trainer indica un criterio diverso.
    private static final int SOGLIA_RPE_PER_INCREMENTO = 7;

    private final FeedbackAllenamentoRepository feedbackRepository;
    private final ClienteRepository clienteRepository;
    private final EsercizioGiornoRepository esercizioGiornoRepository;

    public FeedbackAllenamentoService(FeedbackAllenamentoRepository feedbackRepository,
                                      ClienteRepository clienteRepository,
                                      EsercizioGiornoRepository esercizioGiornoRepository) {
        this.feedbackRepository = feedbackRepository;
        this.clienteRepository = clienteRepository;
        this.esercizioGiornoRepository = esercizioGiornoRepository;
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

        EsercizioGiornoEntity esercizioGiorno = null;
        if (request.esercizioGiornoId() != null) {
            esercizioGiorno = esercizioGiornoRepository.findById(request.esercizioGiornoId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Esercizio-giorno non trovato: " + request.esercizioGiornoId()));
            builder.esercizioGiorno(esercizioGiorno);
        }
        if (request.giornoId() != null) {
            GiornoAllenamentoEntity ref = new GiornoAllenamentoEntity();
            ref.setId(request.giornoId());
            builder.giorno(ref);
        }

        FeedbackAllenamentoEntity salvato = feedbackRepository.save(builder.build());

        applicaProgressioneAutomaticaSeApplicabile(esercizioGiorno, request);

        return toResponse(salvato);
    }

    private void applicaProgressioneAutomaticaSeApplicabile(EsercizioGiornoEntity esercizioGiorno,
                                                            FeedbackAllenamentoRequest request) {
        if (esercizioGiorno == null || !esercizioGiorno.isProgressioneAutomatica()) {
            return;
        }
        if (esercizioGiorno.getIncrementoKg() == null || esercizioGiorno.getCaricoKg() == null) {
            return;
        }
        if (request.rpePercepito() == null || request.rpePercepito() > SOGLIA_RPE_PER_INCREMENTO) {
            return;
        }

        esercizioGiorno.setCaricoKg(esercizioGiorno.getCaricoKg().add(esercizioGiorno.getIncrementoKg()));
        esercizioGiornoRepository.save(esercizioGiorno);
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