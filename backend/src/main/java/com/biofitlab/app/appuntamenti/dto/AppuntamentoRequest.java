package com.biofitlab.app.appuntamenti.dto;

import com.biofitlab.app.appuntamenti.TipoAppuntamento;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record AppuntamentoRequest(
        Long clienteId,           // usato solo se ADMIN; ignorato (risolto dal token) se CLIENTE; deve essere null per tipo BLOCCO
        Long acquistoPacchettoId, // opzionale: appuntamento svincolato da pacchetti se assente
        @NotNull TipoAppuntamento tipo,
        @NotNull LocalDateTime dataOraInizio,
        @NotNull @Min(5) Integer durataMinuti,
        String note
) {
}