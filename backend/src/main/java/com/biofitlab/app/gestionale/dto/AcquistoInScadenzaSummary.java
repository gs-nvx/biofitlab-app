package com.biofitlab.app.gestionale.dto;

import java.time.LocalDate;

public record AcquistoInScadenzaSummary(
        Long acquistoId,
        Long clienteId,
        String clienteNome,
        String pacchettoNome,
        LocalDate dataScadenza,
        long giorniRimanenti
) {
}