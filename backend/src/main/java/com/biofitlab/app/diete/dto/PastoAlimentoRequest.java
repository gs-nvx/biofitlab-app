package com.biofitlab.app.diete.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record PastoAlimentoRequest(
        @NotNull Long alimentoId,
        @NotNull @DecimalMin("0.01") BigDecimal quantita
) {
}