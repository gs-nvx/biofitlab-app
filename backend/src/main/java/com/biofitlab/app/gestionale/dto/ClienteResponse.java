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
        StatoCliente stato,
        String codiceFiscale,
        String partitaIva,
        String indirizzo,
        String citta,
        String cap,
        String provincia,
        String pec,
        String codiceSdi
) {
}