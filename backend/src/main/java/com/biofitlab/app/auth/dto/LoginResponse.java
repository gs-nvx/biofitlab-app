package com.biofitlab.app.auth.dto;

public record LoginResponse(
        String token,
        String email,
        String ruolo
) {
}