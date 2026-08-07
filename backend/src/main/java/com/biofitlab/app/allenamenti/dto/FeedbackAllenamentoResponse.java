package com.biofitlab.app.allenamenti.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FeedbackAllenamentoResponse(
        Long id,
        Long esercizioGiornoId,
        Long giornoId,
        String testo,
        Integer rpePercepito,
        BigDecimal caricoEffettivo,
        LocalDateTime data
) {
}