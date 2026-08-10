package com.biofitlab.app.gestionale.dto;

import com.biofitlab.app.gestionale.entity.StatoPagamento;
import jakarta.validation.constraints.NotNull;

public record StatoPagamentoRequest(
        @NotNull StatoPagamento statoPagamento
) {
}