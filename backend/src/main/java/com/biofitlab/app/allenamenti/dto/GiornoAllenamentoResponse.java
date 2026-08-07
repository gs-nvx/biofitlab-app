package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;

import java.util.List;

public record GiornoAllenamentoResponse(
        Long id,
        String nomeGiorno,
        GiornoSettimana giornoSettimana,
        List<EsercizioGiornoResponse> esercizi
) {
}