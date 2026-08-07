package com.biofitlab.app.auth.controller;

import com.biofitlab.app.auth.service.JwtService;
import com.biofitlab.app.auth.entity.UtenteEntity;
import com.biofitlab.app.auth.repository.UtenteRepository;
import com.biofitlab.app.auth.dto.LoginRequest;
import com.biofitlab.app.auth.dto.LoginResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Slf4j
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UtenteRepository utenteRepository;
    private final JwtService jwtService;

    public AuthController(AuthenticationManager authenticationManager,
                          UtenteRepository utenteRepository,
                          JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.utenteRepository = utenteRepository;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        log.info("richiesta di login ricevuta");
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        UtenteEntity utente = utenteRepository.findByEmail(request.email())
                .orElseThrow(); // non dovrebbe accadere: se l'auth sopra passa, l'utente esiste

        String token = jwtService.generateToken(utente.getEmail(), utente.getRuolo());

        log.info("richiesta di login processata correttamente, token generato");

        return ResponseEntity.ok(new LoginResponse(token, utente.getEmail(), utente.getRuolo().name()));
    }
}