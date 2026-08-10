package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.TipoConsumoPacchetto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record PacchettoRequest(
        @NotBlank String nome,
        String descrizione,
        @NotNull @DecimalMin("0") BigDecimal prezzoListino,
        String diciturafattura,
        @NotNull TipoConsumoPacchetto tipoConsumo,
        Integer numeroIncontriInclusi, // obbligatorio se tipoConsumo = A_INCONTRI
        Integer durataMesi             // obbligatorio se tipoConsumo = A_DURATA
) {
}