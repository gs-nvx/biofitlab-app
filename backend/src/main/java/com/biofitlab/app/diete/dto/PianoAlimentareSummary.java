package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.StatoPiano;

import java.time.LocalDate;

public record PianoAlimentareSummary(
        Long id,
        String nome,
        LocalDate dataInizio,
        LocalDate dataFine,
        StatoPiano stato,
        boolean template
) {
}