package com.biofitlab.app.gestionale.repository;

import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.entity.StatoCliente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<ClienteEntity, Long> {

    @Query(value = "SELECT c FROM ClienteEntity c JOIN FETCH c.utente",
            countQuery = "SELECT count(c) FROM ClienteEntity c")
    Page<ClienteEntity> findAllWithUtente(Pageable pageable);

    @Query("SELECT c FROM ClienteEntity c JOIN FETCH c.utente WHERE c.id = :id")
    Optional<ClienteEntity> findByIdWithUtente(@Param("id") Long id);

    @Query("SELECT c FROM ClienteEntity c JOIN FETCH c.utente u WHERE u.email = :email")
    Optional<ClienteEntity> findByUtenteEmail(@Param("email") String email);

    long countByStato(StatoCliente stato);
}