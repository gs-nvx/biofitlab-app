package com.biofitlab.app.allenamenti.dto;

import jakarta.validation.constraints.NotBlank;

public record EsercizioRequest(
        @NotBlank String nome,
        String gruppoMuscolare,
        String descrizione,
        String attrezzaturaRichiesta
) {
}