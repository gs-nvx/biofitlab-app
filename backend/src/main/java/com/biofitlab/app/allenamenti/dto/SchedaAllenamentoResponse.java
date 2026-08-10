package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.StatoScheda;

import java.time.LocalDate;
import java.util.List;

public record SchedaAllenamentoResponse(
        Long id,
        Long clienteId,
        String nome,
        LocalDate dataInizio,
        LocalDate dataFine,
        String noteGenerali,
        StatoScheda stato,
        boolean template,
        List<GiornoAllenamentoResponse> giorni
) {
}