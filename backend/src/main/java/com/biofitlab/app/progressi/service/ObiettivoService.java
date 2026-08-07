package com.biofitlab.app.progressi.service;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import com.biofitlab.app.progressi.dto.ObiettivoRequest;
import com.biofitlab.app.progressi.dto.ObiettivoResponse;
import com.biofitlab.app.progressi.dto.ObiettivoUpdateRequest;
import com.biofitlab.app.progressi.entity.MisuraCorporeaEntity;
import com.biofitlab.app.progressi.entity.ObiettivoEntity;
import com.biofitlab.app.progressi.entity.StatoObiettivo;
import com.biofitlab.app.progressi.entity.TipoObiettivo;
import com.biofitlab.app.progressi.repository.MisuraCorporeaRepository;
import com.biofitlab.app.progressi.repository.ObiettivoRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.Set;

@Service
public class ObiettivoService {

    // Tipi per cui lo scostamento e' calcolabile automaticamente, usando il peso
    // come unico riferimento diretto disponibile in MisuraCorporea.
    private static final Set<TipoObiettivo> TIPI_CON_SCOSTAMENTO_AUTOMATICO =
            Set.of(TipoObiettivo.DIMAGRIMENTO, TipoObiettivo.IPERTROFIA);

    private final ObiettivoRepository obiettivoRepository;
    private final ClienteRepository clienteRepository;
    private final MisuraCorporeaRepository misuraRepository;

    public ObiettivoService(ObiettivoRepository obiettivoRepository,
                            ClienteRepository clienteRepository,
                            MisuraCorporeaRepository misuraRepository) {
        this.obiettivoRepository = obiettivoRepository;
        this.clienteRepository = clienteRepository;
        this.misuraRepository = misuraRepository;
    }

    public ObiettivoResponse creaObiettivo(Authentication authentication, ObiettivoRequest request) {
        ClienteEntity cliente = risolviCliente(authentication, request.clienteId());

        ObiettivoEntity obiettivo = ObiettivoEntity.builder()
                .cliente(cliente)
                .tipo(request.tipo())
                .valoreTarget(request.valoreTarget())
                .unitaMisura(request.unitaMisura())
                .dataTarget(request.dataTarget())
                .stato(StatoObiettivo.ATTIVO)
                .note(request.note())
                .build();

        return toResponse(obiettivoRepository.save(obiettivo));
    }

    public ObiettivoResponse aggiornaObiettivo(Long id, ObiettivoUpdateRequest request) {
        ObiettivoEntity obiettivo = obiettivoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Obiettivo non trovato: " + id));

        obiettivo.setValoreTarget(request.valoreTarget());
        obiettivo.setUnitaMisura(request.unitaMisura());
        obiettivo.setDataTarget(request.dataTarget());
        obiettivo.setStato(request.stato());
        obiettivo.setNote(request.note());

        return toResponse(obiettivoRepository.save(obiettivo));
    }

    public PageResponse<ObiettivoResponse> listaObiettiviCliente(Long clienteId, Pageable pageable) {
        return PageResponse.from(obiettivoRepository.findByClienteId(clienteId, pageable).map(this::toResponse));
    }

    public PageResponse<ObiettivoResponse> listaObiettiviPropri(Authentication authentication, Pageable pageable) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));
        return listaObiettiviCliente(cliente.getId(), pageable);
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

    private ObiettivoResponse toResponse(ObiettivoEntity o) {
        BigDecimal valoreAttuale = null;
        BigDecimal scostamento = null;

        if (TIPI_CON_SCOSTAMENTO_AUTOMATICO.contains(o.getTipo()) && o.getValoreTarget() != null) {
            Optional<MisuraCorporeaEntity> ultimaMisura =
                    misuraRepository.findFirstByClienteIdOrderByDataDesc(o.getCliente().getId());

            if (ultimaMisura.isPresent() && ultimaMisura.get().getPesoKg() != null) {
                valoreAttuale = ultimaMisura.get().getPesoKg();
                scostamento = valoreAttuale.subtract(o.getValoreTarget());
            }
        }

        return new ObiettivoResponse(
                o.getId(), o.getCliente().getId(), o.getTipo(), o.getValoreTarget(), o.getUnitaMisura(),
                o.getDataCreazione(), o.getDataTarget(), o.getStato(), o.getNote(),
                valoreAttuale, scostamento
        );
    }
}