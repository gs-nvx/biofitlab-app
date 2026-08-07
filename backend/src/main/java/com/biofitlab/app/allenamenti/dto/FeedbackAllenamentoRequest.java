package com.biofitlab.app.allenamenti.dto;

import java.math.BigDecimal;

public record FeedbackAllenamentoRequest(
        Long esercizioGiornoId,
        Long giornoId,
        String testo,
        Integer rpePercepito,
        BigDecimal caricoEffettivo
) {
}