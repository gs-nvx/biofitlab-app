package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.StatoPiano;

import java.time.LocalDate;
import java.util.List;

public record PianoAlimentareResponse(
        Long id,
        Long clienteId,
        String nome,
        LocalDate dataInizio,
        LocalDate dataFine,
        String noteGenerali,
        StatoPiano stato,
        boolean template,
        List<GiornoPianoResponse> giorni
) {
}