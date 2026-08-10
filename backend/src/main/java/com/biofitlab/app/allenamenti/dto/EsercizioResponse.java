package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.GruppoMuscolare;

public record EsercizioResponse(
        Long id,
        String nome,
        GruppoMuscolare gruppoMuscolare,
        String descrizione,
        boolean videoDisponibile,
        String attrezzaturaRichiesta
) {
}