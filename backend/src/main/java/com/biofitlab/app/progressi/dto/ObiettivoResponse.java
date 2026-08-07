package com.biofitlab.app.progressi.dto;

import com.biofitlab.app.progressi.entity.StatoObiettivo;
import com.biofitlab.app.progressi.entity.TipoObiettivo;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ObiettivoResponse(
        Long id,
        Long clienteId,
        TipoObiettivo tipo,
        BigDecimal valoreTarget,
        String unitaMisura,
        LocalDate dataCreazione,
        LocalDate dataTarget,
        StatoObiettivo stato,
        String note,
        BigDecimal valoreAttuale,  // null se non calcolabile automaticamente per questo tipo
        BigDecimal scostamento     // valoreAttuale - valoreTarget; null se valoreAttuale non disponibile
) {
}