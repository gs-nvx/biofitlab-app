package com.biofitlab.app.diete.dto;

import java.math.BigDecimal;

public record PastoAlimentoResponse(
        Long id,
        Long alimentoId,
        String alimentoNome,
        BigDecimal quantita
) {
}