package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.NutrienteRiferimento;

public record CategoriaAlimentoResponse(
        Long id,
        String nome,
        NutrienteRiferimento nutrienteRiferimento
) {
}