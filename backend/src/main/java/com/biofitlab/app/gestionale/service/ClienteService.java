package com.biofitlab.app.gestionale.service;

import com.biofitlab.app.auth.entity.RuoloUtente;
import com.biofitlab.app.auth.entity.UtenteEntity;
import com.biofitlab.app.auth.repository.UtenteRepository;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.StatoCliente;
import com.biofitlab.app.gestionale.dto.ClienteCreateRequest;
import com.biofitlab.app.gestionale.dto.ClienteResponse;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final UtenteRepository utenteRepository;
    private final PasswordEncoder passwordEncoder;

    public ClienteService(ClienteRepository clienteRepository,
                          UtenteRepository utenteRepository,
                          PasswordEncoder passwordEncoder) {
        this.clienteRepository = clienteRepository;
        this.utenteRepository = utenteRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public ClienteResponse creaCliente(ClienteCreateRequest request) {
        if (utenteRepository.findByEmail(request.email()).isPresent()) {
            throw new IllegalArgumentException("Esiste gia' un utente con questa email");
        }

        UtenteEntity utente = UtenteEntity.builder()
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .nome(request.nome())
                .cognome(request.cognome())
                .ruolo(RuoloUtente.CLIENTE)
                .attivo(true)
                .build();
        utente = utenteRepository.save(utente);

        ClienteEntity cliente = ClienteEntity.builder()
                .utente(utente)
                .dataInizioCollaborazione(request.dataInizioCollaborazione())
                .noteAdmin(request.noteAdmin())
                .stato(StatoCliente.ATTIVO)
                .build();
        cliente = clienteRepository.save(cliente);

        return toResponse(cliente);
    }

    public PageResponse<ClienteResponse> listaClienti(Pageable pageable) {
        return PageResponse.from(clienteRepository.findAllWithUtente(pageable).map(this::toResponse));
    }

    public ClienteResponse getCliente(Long id) {
        ClienteEntity cliente = clienteRepository.findByIdWithUtente(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + id));
        return toResponse(cliente);
    }

    private ClienteResponse toResponse(ClienteEntity cliente) {
        UtenteEntity utente = cliente.getUtente();
        return new ClienteResponse(
                cliente.getId(),
                utente.getEmail(),
                utente.getNome(),
                utente.getCognome(),
                cliente.getDataInizioCollaborazione(),
                cliente.getNoteAdmin(),
                cliente.getStato()
        );
    }
}