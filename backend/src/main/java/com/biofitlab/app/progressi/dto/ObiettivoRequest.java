package com.biofitlab.app.progressi.dto;

import com.biofitlab.app.progressi.entity.TipoObiettivo;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ObiettivoRequest(
        Long clienteId, // usato solo se il chiamante e' ADMIN; ignorato (risolto dal token) se CLIENTE
        @NotNull TipoObiettivo tipo,
        BigDecimal valoreTarget,
        String unitaMisura,
        LocalDate dataTarget,
        String note
) {
}