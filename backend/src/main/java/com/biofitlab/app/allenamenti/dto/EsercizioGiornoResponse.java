package com.biofitlab.app.allenamenti.dto;

import java.math.BigDecimal;

public record EsercizioGiornoResponse(
        Long id,
        Long esercizioId,
        String esercizioNome,
        Integer ordine,
        Integer serie,
        String ripetizioni,
        BigDecimal caricoKg,
        Integer tempoRiposoSecondi,
        String noteAdmin,
        boolean progressioneAutomatica,
        BigDecimal incrementoKg
) {
}