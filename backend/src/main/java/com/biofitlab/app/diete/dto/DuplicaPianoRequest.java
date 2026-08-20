package com.biofitlab.app.diete.dto;

public record DuplicaPianoRequest(
        Long clienteId, // obbligatorio se la sorgente e' un template; opzionale altrimenti (default: stesso cliente della sorgente)
        String nome     // opzionale: se assente, "<nome originale> (copia)"
) {
}