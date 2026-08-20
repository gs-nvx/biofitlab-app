package com.biofitlab.app.diete.repository;

import com.biofitlab.app.diete.entity.PianoAlimentareEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PianoAlimentareRepository extends JpaRepository<PianoAlimentareEntity, Long> {

    Page<PianoAlimentareEntity> findByClienteId(Long clienteId, Pageable pageable);

    @Query("""
            SELECT p FROM PianoAlimentareEntity p
            WHERE p.cliente.id = :clienteId AND p.stato = com.biofitlab.app.diete.entity.StatoPiano.ATTIVO
            ORDER BY p.dataInizio DESC
            """)
    Optional<PianoAlimentareEntity> findCorrenteByClienteId(@Param("clienteId") Long clienteId);


    Page<PianoAlimentareEntity> findByIsTemplateTrue(Pageable pageable);
}