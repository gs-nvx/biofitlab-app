package com.biofitlab.app.diete.dto;

import java.math.BigDecimal;

public record AlimentoResponse(
        Long id,
        String nome,
        Long categoriaId,
        String categoriaNome,
        BigDecimal kcal100g,
        BigDecimal proteine100g,
        BigDecimal carboidrati100g,
        BigDecimal lipidi100g
) {
}