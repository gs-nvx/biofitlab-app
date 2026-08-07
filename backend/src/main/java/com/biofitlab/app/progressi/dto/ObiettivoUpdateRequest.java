package com.biofitlab.app.progressi.dto;

import com.biofitlab.app.progressi.entity.StatoObiettivo;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ObiettivoUpdateRequest(
        BigDecimal valoreTarget,
        String unitaMisura,
        LocalDate dataTarget,
        @NotNull StatoObiettivo stato,
        String note
) {
}