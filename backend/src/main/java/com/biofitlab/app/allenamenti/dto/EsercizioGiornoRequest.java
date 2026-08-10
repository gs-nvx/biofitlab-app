package com.biofitlab.app.allenamenti.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record EsercizioGiornoRequest(
        @NotNull Long esercizioId,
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