package com.biofitlab.app.gestionale.repository;

import com.biofitlab.app.gestionale.entity.AcquistoPacchettoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AcquistoPacchettoRepository extends JpaRepository<AcquistoPacchettoEntity, Long> {

    @Query(value = """
            SELECT a FROM AcquistoPacchettoEntity a
            JOIN FETCH a.pacchetto
            WHERE a.cliente.id = :clienteId
            """,
            countQuery = "SELECT count(a) FROM AcquistoPacchettoEntity a WHERE a.cliente.id = :clienteId")
    Page<AcquistoPacchettoEntity> findByClienteId(@Param("clienteId") Long clienteId, Pageable pageable);

    @Query("""
            SELECT a FROM AcquistoPacchettoEntity a
            JOIN FETCH a.pacchetto
            WHERE a.cliente.id = :clienteId
            AND a.stato <> com.biofitlab.app.gestionale.entity.StatoAcquisto.ANNULLATO
            AND NOT EXISTS (SELECT 1 FROM DocumentoRigaEntity r WHERE r.acquistoPacchetto = a)
            """)
    List<AcquistoPacchettoEntity> findNonFatturatiByClienteId(@Param("clienteId") Long clienteId);

    @Query("""
            SELECT a FROM AcquistoPacchettoEntity a
            JOIN FETCH a.cliente c
            JOIN FETCH c.utente
            JOIN FETCH a.pacchetto
            WHERE a.stato = com.biofitlab.app.gestionale.entity.StatoAcquisto.ATTIVO
            AND a.dataScadenza IS NOT NULL
            AND a.dataScadenza BETWEEN :oggi AND :dataLimite
            ORDER BY a.dataScadenza ASC
            """)
    List<AcquistoPacchettoEntity> findInScadenza(@Param("oggi") LocalDate oggi,
                                                 @Param("dataLimite") LocalDate dataLimite);
}