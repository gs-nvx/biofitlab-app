package com.biofitlab.app.auth.repository;

import com.biofitlab.app.auth.entity.UtenteEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UtenteRepository extends JpaRepository<UtenteEntity, Long> {
    Optional<UtenteEntity> findByEmail(String email);
}