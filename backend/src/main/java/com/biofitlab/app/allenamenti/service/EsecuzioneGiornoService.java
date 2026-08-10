package com.biofitlab.app.allenamenti.service;

import com.biofitlab.app.allenamenti.dto.EsecuzioneGiornoRequest;
import com.biofitlab.app.allenamenti.dto.EsecuzioneGiornoResponse;
import com.biofitlab.app.allenamenti.entity.EsecuzioneGiornoEntity;
import com.biofitlab.app.allenamenti.entity.GiornoAllenamentoEntity;
import com.biofitlab.app.allenamenti.repository.EsecuzioneGiornoRepository;
import com.biofitlab.app.allenamenti.repository.GiornoAllenamentoRepository;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class EsecuzioneGiornoService {

    private final EsecuzioneGiornoRepository esecuzioneRepository;
    private final GiornoAllenamentoRepository giornoRepository;
    private final ClienteRepository clienteRepository;

    public EsecuzioneGiornoService(EsecuzioneGiornoRepository esecuzioneRepository,
                                   GiornoAllenamentoRepository giornoRepository,
                                   ClienteRepository clienteRepository) {
        this.esecuzioneRepository = esecuzioneRepository;
        this.giornoRepository = giornoRepository;
        this.clienteRepository = clienteRepository;
    }

    public EsecuzioneGiornoResponse creaEsecuzione(Authentication authentication, EsecuzioneGiornoRequest request) {
        ClienteEntity cliente = risolviCliente(authentication, request.clienteId());

        GiornoAllenamentoEntity giorno = giornoRepository.findById(request.giornoId())
                .orElseThrow(() -> new ResourceNotFoundException("Giorno non trovato: " + request.giornoId()));

        if (esecuzioneRepository.existsByGiornoIdAndClienteIdAndData(giorno.getId(), cliente.getId(), request.data())) {
            throw new IllegalArgumentException("Allenamento gia' segnato come completato per questa data");
        }

        EsecuzioneGiornoEntity esecuzione = EsecuzioneGiornoEntity.builder()
                .giorno(giorno)
                .cliente(cliente)
                .data(request.data())
                .note(request.note())
                .build();

        return toResponse(esecuzioneRepository.save(esecuzione));
    }

    public PageResponse<EsecuzioneGiornoResponse> listaEsecuzioniCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(esecuzioneRepository.findByClienteId(clienteId, pageable).map(this::toResponse));
    }

    public PageResponse<EsecuzioneGiornoResponse> listaEsecuzioniProprie(Authentication authentication, Pageable pageable) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));
        return listaEsecuzioniCliente(cliente.getId(), pageable);
    }

    private ClienteEntity risolviCliente(Authentication authentication, Long clienteIdRichiesto) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            if (clienteIdRichiesto == null) {
                throw new IllegalArgumentException("clienteId obbligatorio per l'admin");
            }
            return clienteRepository.findById(clienteIdRichiesto)
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + clienteIdRichiesto));
        }

        return clienteRepository.findByUtenteEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));
    }

    private EsecuzioneGiornoResponse toResponse(EsecuzioneGiornoEntity e) {
        return new EsecuzioneGiornoResponse(
                e.getId(), e.getCliente().getId(), e.getGiorno().getId(),
                e.getGiorno().getNomeGiorno(), e.getData(), e.getNote()
        );
    }
}