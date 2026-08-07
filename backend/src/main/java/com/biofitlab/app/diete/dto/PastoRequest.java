package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.TipoPasto;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record PastoRequest(
        @NotNull TipoPasto tipoPasto,
        Integer ordine,
        List<PastoAlimentoRequest> alimenti
) {
}