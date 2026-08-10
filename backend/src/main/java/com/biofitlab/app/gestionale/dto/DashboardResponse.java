package com.biofitlab.app.gestionale.dto;

import java.util.List;

public record DashboardResponse(
        long clientiAttivi,
        long clientiSospesi,
        long clientiCessati,
        FatturatoPeriodoResponse fatturato,
        List<AcquistoInScadenzaSummary> acquistiInScadenza
) {
}