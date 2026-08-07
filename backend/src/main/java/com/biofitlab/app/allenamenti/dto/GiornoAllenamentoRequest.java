package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;

import java.util.List;

public record GiornoAllenamentoRequest(
        String nomeGiorno,
        GiornoSettimana giornoSettimana,
        List<EsercizioGiornoRequest> esercizi
) {
}