package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.StatoAcquisto;
import com.biofitlab.app.gestionale.entity.TipoConsumoPacchetto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AcquistoPacchettoResponse(
        Long id,
        Long clienteId,
        Long pacchettoId,
        String pacchettoNome,
        TipoConsumoPacchetto tipoConsumo,
        BigDecimal prezzoPattuito,
        LocalDate dataAcquisto,
        Integer incontriResidui,
        LocalDate dataScadenza,
        StatoAcquisto statoEffettivo // calcolato: ANNULLATO se tale, TERMINATO se esaurito/scaduto, altrimenti ATTIVO
) {
}