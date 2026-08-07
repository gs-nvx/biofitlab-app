package com.biofitlab.app.allenamenti.dto;

public record EsercizioResponse(
        Long id,
        String nome,
        String gruppoMuscolare,
        String descrizione,
        boolean videoDisponibile,
        String attrezzaturaRichiesta
) {
}