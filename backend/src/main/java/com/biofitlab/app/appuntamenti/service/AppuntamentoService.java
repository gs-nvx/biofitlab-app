package com.biofitlab.app.appuntamenti.service;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;
import com.biofitlab.app.appuntamenti.StatoAppuntamento;
import com.biofitlab.app.appuntamenti.TipoAppuntamento;
import com.biofitlab.app.appuntamenti.dto.AppuntamentoRequest;
import com.biofitlab.app.appuntamenti.dto.AppuntamentoResponse;
import com.biofitlab.app.appuntamenti.dto.FinestraLiberaResponse;
import com.biofitlab.app.appuntamenti.entity.AppuntamentoEntity;
import com.biofitlab.app.appuntamenti.entity.DisponibilitaSettimanaleEntity;
import com.biofitlab.app.appuntamenti.repository.AppuntamentoRepository;
import com.biofitlab.app.appuntamenti.repository.DisponibilitaSettimanaleRepository;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.StatoAcquisto;
import com.biofitlab.app.gestionale.entity.TipoConsumoPacchetto;
import com.biofitlab.app.gestionale.entity.AcquistoPacchettoEntity;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.AcquistoPacchettoRepository;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class AppuntamentoService {

    private final AppuntamentoRepository appuntamentoRepository;
    private final DisponibilitaSettimanaleRepository disponibilitaRepository;
    private final ClienteRepository clienteRepository;
    private final AcquistoPacchettoRepository acquistoRepository;

    public AppuntamentoService(AppuntamentoRepository appuntamentoRepository,
                               DisponibilitaSettimanaleRepository disponibilitaRepository,
                               ClienteRepository clienteRepository,
                               AcquistoPacchettoRepository acquistoRepository) {
        this.appuntamentoRepository = appuntamentoRepository;
        this.disponibilitaRepository = disponibilitaRepository;
        this.clienteRepository = clienteRepository;
        this.acquistoRepository = acquistoRepository;
    }

    public AppuntamentoResponse creaAppuntamento(Authentication authentication, AppuntamentoRequest request) {
        boolean isAdmin = isAdmin(authentication);
        LocalDateTime inizio = request.dataOraInizio();
        LocalDateTime fine = inizio.plusMinutes(request.durataMinuti());

        if (!inizio.isBefore(fine)) {
            throw new IllegalArgumentException("Orario non valido");
        }

        ClienteEntity cliente = null;
        AcquistoPacchettoEntity acquisto = null;

        if (request.tipo() == TipoAppuntamento.BLOCCO) {
            if (!isAdmin) {
                throw new IllegalArgumentException("Solo l'admin puo' creare un blocco di indisponibilita'");
            }
            if (request.clienteId() != null || request.acquistoPacchettoId() != null) {
                throw new IllegalArgumentException("Un blocco non puo' essere associato a un cliente o a un acquisto");
            }
        } else {
            cliente = isAdmin
                    ? clienteRepository.findById(requireClienteId(request.clienteId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato: " + request.clienteId()))
                    : clienteRepository.findByUtenteEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));

            if (request.acquistoPacchettoId() != null) {
                acquisto = acquistoRepository.findById(request.acquistoPacchettoId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Acquisto non trovato: " + request.acquistoPacchettoId()));
                if (!acquisto.getCliente().getId().equals(cliente.getId())) {
                    throw new IllegalArgumentException("L'acquisto indicato non appartiene a questo cliente");
                }
            }
        }

        if (appuntamentoRepository.findAttiviNelPeriodo(inizio, fine).stream()
                .anyMatch(esistente -> sovrappone(esistente, inizio, fine))) {
            throw new IllegalArgumentException("Orario non disponibile: sovrapposizione con un altro appuntamento");
        }

        if (!isAdmin) {
            validaDentroDisponibilita(inizio, fine);
        }

        StatoAppuntamento statoIniziale = (isAdmin || request.tipo() == TipoAppuntamento.BLOCCO)
                ? StatoAppuntamento.CONFERMATO
                : StatoAppuntamento.RICHIESTO;

        AppuntamentoEntity appuntamento = AppuntamentoEntity.builder()
                .cliente(cliente)
                .acquistoPacchetto(acquisto)
                .tipo(request.tipo())
                .dataOraInizio(inizio)
                .dataOraFine(fine)
                .stato(statoIniziale)
                .note(request.note())
                .build();

        return toResponse(appuntamentoRepository.save(appuntamento));
    }

    public AppuntamentoResponse conferma(Long id) {
        AppuntamentoEntity a = findEntity(id);
        richiedeStato(a, StatoAppuntamento.RICHIESTO);
        a.setStato(StatoAppuntamento.CONFERMATO);
        return toResponse(a);
    }

    public AppuntamentoResponse rifiuta(Long id) {
        AppuntamentoEntity a = findEntity(id);
        richiedeStato(a, StatoAppuntamento.RICHIESTO);
        a.setStato(StatoAppuntamento.RIFIUTATO);
        return toResponse(a);
    }

    public AppuntamentoResponse annulla(Authentication authentication, Long id) {
        AppuntamentoEntity a = findEntity(id);

        if (a.getStato() == StatoAppuntamento.COMPLETATO) {
            throw new IllegalArgumentException("Impossibile annullare un appuntamento gia' completato");
        }
        if (!isAdmin(authentication) && (a.getCliente() == null || !a.getCliente().getUtente().getEmail().equals(authentication.getName()))) {
            throw new IllegalArgumentException("Non puoi annullare un appuntamento di un altro cliente");
        }

        a.setStato(StatoAppuntamento.ANNULLATO);
        return toResponse(a);
    }

    public AppuntamentoResponse completa(Long id) {
        AppuntamentoEntity a = findEntity(id);
        richiedeStato(a, StatoAppuntamento.CONFERMATO);
        a.setStato(StatoAppuntamento.COMPLETATO);

        if (a.getAcquistoPacchetto() != null) {
            decrementaCounterSeApplicabile(a.getAcquistoPacchetto());
        }

        return toResponse(a);
    }

    private void decrementaCounterSeApplicabile(AcquistoPacchettoEntity acquisto) {
        TipoConsumoPacchetto tipoConsumo = acquisto.getPacchetto().getTipoConsumo();
        boolean consumaIncontro = tipoConsumo == TipoConsumoPacchetto.A_INCONTRI
                || tipoConsumo == TipoConsumoPacchetto.INCONTRO_SINGOLO;

        if (!consumaIncontro || acquisto.getStato() == StatoAcquisto.ANNULLATO) {
            return;
        }
        if (acquisto.getIncontriResidui() != null && acquisto.getIncontriResidui() > 0) {
            acquisto.setIncontriResidui(acquisto.getIncontriResidui() - 1);
        }
        // Se i residui sono gia' a 0 non blocchiamo il completamento dell'appuntamento:
        // l'incontro e' comunque avvenuto, il conteggio semplicemente non scende sotto zero.
    }

    public PageResponse<AppuntamentoResponse> cercaAgendaCompleta(Long clienteId, StatoAppuntamento stato,
                                                                  LocalDateTime dataDa, LocalDateTime dataA,
                                                                  Pageable pageable) {
        return PageResponse.from(
                appuntamentoRepository.search(clienteId, stato, dataDa, dataA, pageable).map(this::toResponse)
        );
    }

    public List<AppuntamentoResponse> agendaPropria(Authentication authentication, LocalDateTime dataDa, LocalDateTime dataA) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));
        return appuntamentoRepository.findByClienteAndPeriodo(cliente.getId(), dataDa, dataA).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<FinestraLiberaResponse> calcolaFinestreLibere(LocalDate dataDa, LocalDate dataA) {
        List<FinestraLiberaResponse> risultato = new ArrayList<>();

        for (LocalDate giorno = dataDa; !giorno.isAfter(dataA); giorno = giorno.plusDays(1)) {
            GiornoSettimana dow = mappaGiornoSettimana(giorno);
            List<DisponibilitaSettimanaleEntity> disponibilita =
                    disponibilitaRepository.findByGiornoSettimanaOrderByOraInizioAsc(dow);

            if (disponibilita.isEmpty()) {
                continue;
            }

            LocalDateTime inizioGiorno = giorno.atStartOfDay();
            LocalDateTime fineGiorno = giorno.plusDays(1).atStartOfDay();
            List<AppuntamentoEntity> occupati = appuntamentoRepository.findAttiviNelPeriodo(inizioGiorno, fineGiorno);

            for (DisponibilitaSettimanaleEntity fascia : disponibilita) {
                risultato.addAll(sottraiOccupati(giorno, fascia.getOraInizio(), fascia.getOraFine(), occupati));
            }
        }

        return risultato;
    }

    private List<FinestraLiberaResponse> sottraiOccupati(LocalDate giorno, LocalTime fasciaInizio, LocalTime fasciaFine,
                                                         List<AppuntamentoEntity> occupati) {
        List<FinestraLiberaResponse> libere = new ArrayList<>();
        LocalTime cursore = fasciaInizio;

        List<AppuntamentoEntity> occupatiOrdinati = occupati.stream()
                .filter(a -> sovrapponeGiorno(a, giorno, fasciaInizio, fasciaFine))
                .sorted((a, b) -> a.getDataOraInizio().compareTo(b.getDataOraInizio()))
                .toList();

        for (AppuntamentoEntity occ : occupatiOrdinati) {
            LocalTime occInizio = clampOra(occ.getDataOraInizio(), giorno, fasciaInizio);
            LocalTime occFine = clampOra(occ.getDataOraFine(), giorno, fasciaFine);

            if (occInizio.isAfter(cursore)) {
                libere.add(new FinestraLiberaResponse(giorno, cursore, occInizio));
            }
            if (occFine.isAfter(cursore)) {
                cursore = occFine;
            }
        }

        if (cursore.isBefore(fasciaFine)) {
            libere.add(new FinestraLiberaResponse(giorno, cursore, fasciaFine));
        }

        return libere;
    }

    private boolean sovrapponeGiorno(AppuntamentoEntity a, LocalDate giorno, LocalTime fasciaInizio, LocalTime fasciaFine) {
        LocalDateTime fasciaInizioDt = giorno.atTime(fasciaInizio);
        LocalDateTime fasciaFineDt = giorno.atTime(fasciaFine);
        return a.getDataOraInizio().isBefore(fasciaFineDt) && a.getDataOraFine().isAfter(fasciaInizioDt);
    }

    private LocalTime clampOra(LocalDateTime valore, LocalDate giorno, LocalTime limite) {
        if (!valore.toLocalDate().isEqual(giorno)) {
            return valore.toLocalDate().isBefore(giorno) ? LocalTime.MIN : LocalTime.MAX;
        }
        return valore.toLocalTime();
    }

    private void validaDentroDisponibilita(LocalDateTime inizio, LocalDateTime fine) {
        if (!inizio.toLocalDate().isEqual(fine.toLocalDate())) {
            throw new IllegalArgumentException("L'appuntamento deve essere contenuto in un singolo giorno");
        }
        GiornoSettimana dow = mappaGiornoSettimana(inizio.toLocalDate());
        boolean dentroFascia = disponibilitaRepository.findByGiornoSettimanaOrderByOraInizioAsc(dow).stream()
                .anyMatch(f -> !inizio.toLocalTime().isBefore(f.getOraInizio()) && !fine.toLocalTime().isAfter(f.getOraFine()));

        if (!dentroFascia) {
            throw new IllegalArgumentException("Orario fuori dalla disponibilita' impostata");
        }
    }

    private GiornoSettimana mappaGiornoSettimana(LocalDate data) {
        return switch (data.getDayOfWeek()) {
            case MONDAY -> GiornoSettimana.LUNEDI;
            case TUESDAY -> GiornoSettimana.MARTEDI;
            case WEDNESDAY -> GiornoSettimana.MERCOLEDI;
            case THURSDAY -> GiornoSettimana.GIOVEDI;
            case FRIDAY -> GiornoSettimana.VENERDI;
            case SATURDAY -> GiornoSettimana.SABATO;
            case SUNDAY -> GiornoSettimana.DOMENICA;
        };
    }

    private boolean sovrappone(AppuntamentoEntity esistente, LocalDateTime inizio, LocalDateTime fine) {
        return esistente.getDataOraInizio().isBefore(fine) && esistente.getDataOraFine().isAfter(inizio);
    }

    private Long requireClienteId(Long clienteId) {
        if (clienteId == null) {
            throw new IllegalArgumentException("clienteId obbligatorio per l'admin");
        }
        return clienteId;
    }

    private void richiedeStato(AppuntamentoEntity a, StatoAppuntamento richiesto) {
        if (a.getStato() != richiesto) {
            throw new IllegalArgumentException("Operazione non valida: l'appuntamento e' in stato " + a.getStato());
        }
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private AppuntamentoEntity findEntity(Long id) {
        return appuntamentoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appuntamento non trovato: " + id));
    }

    private AppuntamentoResponse toResponse(AppuntamentoEntity a) {
        return new AppuntamentoResponse(
                a.getId(),
                a.getCliente() != null ? a.getCliente().getId() : null,
                a.getCliente() != null ? a.getCliente().getUtente().getNome() + " " + a.getCliente().getUtente().getCognome() : null,
                a.getAcquistoPacchetto() != null ? a.getAcquistoPacchetto().getId() : null,
                a.getAcquistoPacchetto() != null ? a.getAcquistoPacchetto().getPacchetto().getNome() : null,
                a.getTipo(),
                a.getDataOraInizio(),
                a.getDataOraFine(),
                a.getStato(),
                a.getNote()
        );
    }
}