package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.StatoPagamento;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DocumentoResponse(
        Long id,
        String numeroProgressivo,
        Long clienteId,
        LocalDate dataEmissione,
        boolean regimeForfettario,
        boolean applicaEnpab,
        BigDecimal aliquotaIva,
        BigDecimal imponibile,
        BigDecimal cassaEnpab,
        BigDecimal iva,
        BigDecimal bollo,
        BigDecimal totale,
        StatoPagamento statoPagamento,
        String noteAdmin,
        List<DocumentoRigaResponse> righe
) {
}