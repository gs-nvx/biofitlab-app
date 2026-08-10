package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.StatoScheda;

import java.time.LocalDate;

public record SchedaAllenamentoSummary(
        Long id,
        String nome,
        LocalDate dataInizio,
        LocalDate dataFine,
        StatoScheda stato,
        boolean template
) {
}