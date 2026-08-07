package com.biofitlab.app.diete.dto;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;

import java.util.List;

public record GiornoPianoResponse(
        Long id,
        GiornoSettimana giornoSettimana,
        String noteGiorno,
        List<PastoResponse> pasti
) {
}