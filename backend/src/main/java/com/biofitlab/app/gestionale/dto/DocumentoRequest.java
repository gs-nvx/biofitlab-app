package com.biofitlab.app.gestionale.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DocumentoRequest(
        @NotNull Long clienteId,
        @NotNull LocalDate dataEmissione,
        boolean regimeForfettario,
        boolean applicaEnpab,
        @DecimalMin("0") BigDecimal aliquotaIva, // obbligatoria se regimeForfettario = false
        String noteAdmin,
        @NotEmpty List<@Valid DocumentoRigaRequest> righe
) {
}