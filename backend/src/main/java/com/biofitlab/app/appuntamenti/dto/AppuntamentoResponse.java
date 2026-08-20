package com.biofitlab.app.appuntamenti.dto;

import com.biofitlab.app.appuntamenti.StatoAppuntamento;
import com.biofitlab.app.appuntamenti.TipoAppuntamento;

import java.time.LocalDateTime;

public record AppuntamentoResponse(
        Long id,
        Long clienteId,
        String clienteNome,
        Long acquistoPacchettoId,
        String pacchettoNome,
        TipoAppuntamento tipo,
        LocalDateTime dataOraInizio,
        LocalDateTime dataOraFine,
        StatoAppuntamento stato,
        String note
) {
}