package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.GruppoMuscolare;
import jakarta.validation.constraints.NotBlank;

public record EsercizioRequest(
        @NotBlank String nome,
        GruppoMuscolare gruppoMuscolare,
        String descrizione,
        String attrezzaturaRichiesta
) {
}