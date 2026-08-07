package com.biofitlab.app.diete.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record AlimentoRequest(
        @NotBlank String nome,
        @NotNull Long categoriaId,
        @NotNull @DecimalMin("0") BigDecimal kcal100g,
        @NotNull @DecimalMin("0") BigDecimal proteine100g,
        @NotNull @DecimalMin("0") BigDecimal carboidrati100g,
        @NotNull @DecimalMin("0") BigDecimal lipidi100g
) {
}