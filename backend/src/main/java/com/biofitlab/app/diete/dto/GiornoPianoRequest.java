package com.biofitlab.app.diete.dto;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;

import java.util.List;

public record GiornoPianoRequest(
        GiornoSettimana giornoSettimana,
        String noteGiorno,
        List<PastoRequest> pasti
) {
}