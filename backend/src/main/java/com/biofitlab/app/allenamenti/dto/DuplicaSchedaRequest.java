package com.biofitlab.app.allenamenti.dto;

public record DuplicaSchedaRequest(
        Long clienteId, // obbligatorio se la sorgente e' un template; opzionale altrimenti (default: stesso cliente della sorgente)
        String nome     // opzionale: se assente, "<nome originale> (copia)"
) {
}