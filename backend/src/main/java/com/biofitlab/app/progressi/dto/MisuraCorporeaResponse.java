package com.biofitlab.app.progressi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MisuraCorporeaResponse(
        Long id,
        Long clienteId,
        LocalDate data,
        BigDecimal pesoKg,
        BigDecimal circonferenzaVita,
        BigDecimal circonferenzaFianchi,
        BigDecimal circonferenzaBraccio,
        BigDecimal circonferenzaCoscia,
        BigDecimal percentualeMassaGrassa,
        String note
) {
}