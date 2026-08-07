package com.biofitlab.app.progressi.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MisuraCorporeaRequest(
        Long clienteId, // usato solo se il chiamante e' ADMIN; ignorato (risolto dal token) se CLIENTE
        @NotNull LocalDate data,
        BigDecimal pesoKg,
        BigDecimal circonferenzaVita,
        BigDecimal circonferenzaFianchi,
        BigDecimal circonferenzaBraccio,
        BigDecimal circonferenzaCoscia,
        BigDecimal percentualeMassaGrassa,
        String note
) {
}