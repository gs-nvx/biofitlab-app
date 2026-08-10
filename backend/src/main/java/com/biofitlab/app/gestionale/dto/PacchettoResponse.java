package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.TipoConsumoPacchetto;

import java.math.BigDecimal;

public record PacchettoResponse(
        Long id,
        String nome,
        String descrizione,
        BigDecimal prezzoListino,
        String diciturafattura,
        TipoConsumoPacchetto tipoConsumo,
        Integer numeroIncontriInclusi,
        Integer durataMesi
) {
}