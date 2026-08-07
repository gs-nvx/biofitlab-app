package com.biofitlab.app.gestionale.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record ClienteCreateRequest(
        @NotBlank @Email String email,
        @NotBlank String password,
        @NotBlank String nome,
        @NotBlank String cognome,
        LocalDate dataInizioCollaborazione,
        String noteAdmin
) {
}