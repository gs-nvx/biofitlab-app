package com.biofitlab.app.progressi.service;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import com.biofitlab.app.progressi.dto.MisuraCorporeaRequest;
import com.biofitlab.app.progressi.dto.MisuraCorporeaResponse;
import com.biofitlab.app.progressi.entity.MisuraCorporeaEntity;
import com.biofitlab.app.progressi.repository.MisuraCorporeaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class MisuraCorporeaService {

    private final MisuraCorporeaRepository misuraRepository;
    private final ClienteRepository clienteRepository;

    public MisuraCorporeaService(MisuraCorporeaRepository misuraRepository, ClienteRepository clienteRepository) {
        this.misuraRepository = misuraRepository;
        this.clienteRepository = clienteRepository;
    }

    public MisuraCorporeaResponse creaMisura(Authentication authentication, MisuraCorporeaRequest request) {
        ClienteEntity cliente = risolviCliente(authentication, request.clienteId());

        MisuraCorporeaEntity misura = MisuraCorporeaEntity.builder()
                .cliente(cliente)
                .data(request.data())
                .pesoKg(request.pesoKg())
                .circonferenzaVita(request.circonferenzaVita())
                .circonferenzaFianchi(request.circonferenzaFianchi())
                .circonferenzaBraccio(request.circonferenzaBraccio())
                .circonferenzaCoscia(request.circonferenzaCoscia())
                .percentualeMassaGrassa(request.percentualeMassaGrassa())
                .note(request.note())
                .build();

        return toResponse(misuraRepository.save(misura));
    }

    public PageResponse<MisuraCorporeaResponse> listaMisureCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(misuraRepository.findByClienteId(clienteId, pageable).map(this::toResponse));
    }

    public PageResponse<MisuraCorporeaResponse> listaMisureProprie(Authentication authentication, Pageable pageable) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));
        return listaMisureCliente(cliente.getId(), pageable);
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

        // Cliente: il proprio id si risolve sempre dal token, un eventuale clienteId nel body viene ignorato
        // per evitare che un cliente possa registrare misure a nome di un altro.
        return clienteRepository.findByUtenteEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));
    }

    private MisuraCorporeaResponse toResponse(MisuraCorporeaEntity m) {
        return new MisuraCorporeaResponse(
                m.getId(), m.getCliente().getId(), m.getData(), m.getPesoKg(),
                m.getCirconferenzaVita(), m.getCirconferenzaFianchi(),
                m.getCirconferenzaBraccio(), m.getCirconferenzaCoscia(),
                m.getPercentualeMassaGrassa(), m.getNote()
        );
    }
}