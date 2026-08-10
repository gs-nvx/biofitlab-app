package com.biofitlab.app.allenamenti.dto;

import java.time.LocalDate;

public record EsecuzioneGiornoResponse(
        Long id,
        Long clienteId,
        Long giornoId,
        String nomeGiorno,
        LocalDate data,
        String note
) {
}