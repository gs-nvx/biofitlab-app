package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.NutrienteRiferimento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CategoriaAlimentoRequest(
        @NotBlank String nome,
        @NotNull NutrienteRiferimento nutrienteRiferimento
) {
}