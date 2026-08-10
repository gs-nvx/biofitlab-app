package com.biofitlab.app.allenamenti.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record EsecuzioneGiornoRequest(
        Long clienteId, // usato solo se il chiamante e' ADMIN; ignorato (risolto dal token) se CLIENTE
        @NotNull Long giornoId,
        @NotNull LocalDate data,
        String note
) {
}