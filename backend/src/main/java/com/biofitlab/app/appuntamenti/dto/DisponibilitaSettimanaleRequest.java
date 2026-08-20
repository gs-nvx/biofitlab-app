package com.biofitlab.app.appuntamenti.dto;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;
import jakarta.validation.constraints.NotNull;

import java.time.LocalTime;

public record DisponibilitaSettimanaleRequest(
        @NotNull GiornoSettimana giornoSettimana,
        @NotNull LocalTime oraInizio,
        @NotNull LocalTime oraFine
) {
}