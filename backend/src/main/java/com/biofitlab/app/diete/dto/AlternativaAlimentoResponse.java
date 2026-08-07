package com.biofitlab.app.diete.dto;

import java.math.BigDecimal;

public record AlternativaAlimentoResponse(
        Long alimentoId,
        String nome,
        BigDecimal quantitaEquivalente,
        BigDecimal kcalRisultanti
) {
}