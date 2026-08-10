package com.biofitlab.app.gestionale.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AcquistoPacchettoRequest(
        @NotNull Long clienteId,
        @NotNull Long pacchettoId,
        @NotNull @DecimalMin("0") BigDecimal prezzoPattuito,
        @NotNull LocalDate dataAcquisto
) {
}