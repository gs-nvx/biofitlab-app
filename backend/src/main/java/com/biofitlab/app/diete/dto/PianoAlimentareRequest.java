package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.StatoPiano;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record PianoAlimentareRequest(
        Long clienteId,
        @NotBlank String nome,
        LocalDate dataInizio,
        LocalDate dataFine,
        String noteGenerali,
        @NotNull StatoPiano stato,
        boolean template,
        List<GiornoPianoRequest> giorni
) {
}