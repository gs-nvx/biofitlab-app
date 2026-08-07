package com.biofitlab.app.diete.dto;

import jakarta.validation.constraints.NotNull;

public record SelezioneAlternativaRequest(
        @NotNull Long pastoAlimentoId,
        @NotNull Long alimentoSceltoId
) {
}