package com.biofitlab.app.gestionale.dto;

import java.math.BigDecimal;

public record DocumentoRigaResponse(
        Long id,
        Long acquistoPacchettoId,
        String pacchettoNome,
        String descrizione,
        BigDecimal importo
) {
}