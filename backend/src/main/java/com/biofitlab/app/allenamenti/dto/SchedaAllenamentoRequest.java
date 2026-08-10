package com.biofitlab.app.allenamenti.dto;

import com.biofitlab.app.allenamenti.entity.StatoScheda;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record SchedaAllenamentoRequest(
        Long clienteId,
        @NotBlank String nome,
        LocalDate dataInizio,
        LocalDate dataFine,
        String noteGenerali,
        @NotNull StatoScheda stato,
        boolean template,
        List<GiornoAllenamentoRequest> giorni
) {
}