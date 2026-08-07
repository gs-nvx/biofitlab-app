package com.biofitlab.app.diete.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record SelezioneAlternativaResponse(
        Long id,
        Long pastoAlimentoId,
        Long alimentoSceltoId,
        String alimentoSceltoNome,
        BigDecimal quantitaScelta,
        LocalDateTime data
) {
}