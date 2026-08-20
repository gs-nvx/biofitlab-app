package com.biofitlab.app.appuntamenti.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record FinestraLiberaResponse(
        LocalDate data,
        LocalTime oraInizio,
        LocalTime oraFine
) {
}