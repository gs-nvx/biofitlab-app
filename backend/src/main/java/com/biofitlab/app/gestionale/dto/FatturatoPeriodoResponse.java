package com.biofitlab.app.gestionale.dto;

import java.math.BigDecimal;

public record FatturatoPeriodoResponse(
        BigDecimal totale,
        BigDecimal incassato,
        BigDecimal daIncassare,
        long numeroFatture
) {
}