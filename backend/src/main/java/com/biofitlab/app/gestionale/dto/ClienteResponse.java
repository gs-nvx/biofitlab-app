package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.StatoCliente;

import java.time.LocalDate;

public record ClienteResponse(
        Long id,
        String email,
        String nome,
        String cognome,
        LocalDate dataInizioCollaborazione,
        String noteAdmin,
        StatoCliente stato
) {
}