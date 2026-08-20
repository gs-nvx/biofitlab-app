package com.biofitlab.app.appuntamenti.dto;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;

import java.time.LocalTime;

public record DisponibilitaSettimanaleResponse(
        Long id,
        GiornoSettimana giornoSettimana,
        LocalTime oraInizio,
        LocalTime oraFine
) {
}