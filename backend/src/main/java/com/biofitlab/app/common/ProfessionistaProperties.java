package com.biofitlab.app.common;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "professionista")
public record ProfessionistaProperties(
        String nome,
        String indirizzo,
        String codiceFiscale,
        String partitaIva,
        String pec,
        String iban
) {
}