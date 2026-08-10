package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.StatoCliente;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ClienteUpdateRequest(
        @NotBlank String nome,
        @NotBlank String cognome,
        LocalDate dataInizioCollaborazione,
        String noteAdmin,
        @NotNull StatoCliente stato,
        @Size(min = 16, max = 16) String codiceFiscale,
        @Size(min = 11, max = 11) String partitaIva,
        String indirizzo,
        String citta,
        @Size(max = 10) String cap,
        @Size(min = 2, max = 2) String provincia,
        @Email String pec,
        @Size(min = 6, max = 7) String codiceSdi
) {
}