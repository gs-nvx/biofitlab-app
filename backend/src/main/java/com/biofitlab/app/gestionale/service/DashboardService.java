package com.biofitlab.app.gestionale.service;

import com.biofitlab.app.gestionale.entity.StatoCliente;
import com.biofitlab.app.gestionale.entity.StatoPagamento;
import com.biofitlab.app.gestionale.dto.AcquistoInScadenzaSummary;
import com.biofitlab.app.gestionale.dto.DashboardResponse;
import com.biofitlab.app.gestionale.dto.FatturatoPeriodoResponse;
import com.biofitlab.app.gestionale.entity.AcquistoPacchettoEntity;
import com.biofitlab.app.gestionale.repository.AcquistoPacchettoRepository;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import com.biofitlab.app.gestionale.repository.DocumentoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final ClienteRepository clienteRepository;
    private final DocumentoRepository documentoRepository;
    private final AcquistoPacchettoRepository acquistoRepository;

    public DashboardService(ClienteRepository clienteRepository,
                            DocumentoRepository documentoRepository,
                            AcquistoPacchettoRepository acquistoRepository) {
        this.clienteRepository = clienteRepository;
        this.documentoRepository = documentoRepository;
        this.acquistoRepository = acquistoRepository;
    }

    public DashboardResponse getDashboard(LocalDate dataDa, LocalDate dataA, int giorniScadenza) {
        long clientiAttivi = clienteRepository.countByStato(StatoCliente.ATTIVO);
        long clientiSospesi = clienteRepository.countByStato(StatoCliente.SOSPESO);
        long clientiCessati = clienteRepository.countByStato(StatoCliente.CESSATO);

        FatturatoPeriodoResponse fatturato = new FatturatoPeriodoResponse(
                documentoRepository.sommaTotalePeriodo(dataDa, dataA, null),
                documentoRepository.sommaTotalePeriodo(dataDa, dataA, StatoPagamento.PAGATA),
                documentoRepository.sommaTotalePeriodo(dataDa, dataA, StatoPagamento.NON_PAGATA),
                documentoRepository.contaDocumentiPeriodo(dataDa, dataA)
        );

        LocalDate oggi = LocalDate.now();
        LocalDate dataLimite = oggi.plusDays(giorniScadenza);

        var acquistiInScadenza = acquistoRepository.findInScadenza(oggi, dataLimite).stream()
                .map(a -> toAcquistoInScadenza(a, oggi))
                .toList();

        return new DashboardResponse(clientiAttivi, clientiSospesi, clientiCessati, fatturato, acquistiInScadenza);
    }

    private AcquistoInScadenzaSummary toAcquistoInScadenza(AcquistoPacchettoEntity a, LocalDate oggi) {
        return new AcquistoInScadenzaSummary(
                a.getId(),
                a.getCliente().getId(),
                a.getCliente().getUtente().getNome() + " " + a.getCliente().getUtente().getCognome(),
                a.getPacchetto().getNome(),
                a.getDataScadenza(),
                ChronoUnit.DAYS.between(oggi, a.getDataScadenza())
        );
    }
}