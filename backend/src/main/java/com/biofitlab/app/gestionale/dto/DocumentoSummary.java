package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.StatoPagamento;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DocumentoSummary(
        Long id,
        String numeroProgressivo,
        Long clienteId,
        LocalDate dataEmissione,
        BigDecimal totale,
        StatoPagamento statoPagamento
) {
}