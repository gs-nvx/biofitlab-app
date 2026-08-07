package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.TipoPasto;

import java.util.List;

public record PastoResponse(
        Long id,
        TipoPasto tipoPasto,
        Integer ordine,
        List<PastoAlimentoResponse> alimenti
) {
}