package com.biofitlab.app.appuntamenti.repository;

import com.biofitlab.app.appuntamenti.entity.AppuntamentoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AppuntamentoRepository extends JpaRepository<AppuntamentoEntity, Long> {

    @Query("""
            SELECT a FROM AppuntamentoEntity a
            WHERE (:clienteId IS NULL OR a.cliente.id = :clienteId)
            AND (:stato IS NULL OR a.stato = :stato)
            AND a.dataOraInizio < :dataA
            AND a.dataOraFine > :dataDa
            """)
    Page<AppuntamentoEntity> search(@Param("clienteId") Long clienteId,
                                    @Param("stato") com.biofitlab.app.appuntamenti.StatoAppuntamento stato,
                                    @Param("dataDa") LocalDateTime dataDa,
                                    @Param("dataA") LocalDateTime dataA,
                                    Pageable pageable);

    @Query("""
            SELECT a FROM AppuntamentoEntity a
            WHERE a.cliente.id = :clienteId
            AND a.dataOraInizio < :dataA
            AND a.dataOraFine > :dataDa
            """)
    List<AppuntamentoEntity> findByClienteAndPeriodo(@Param("clienteId") Long clienteId,
                                                     @Param("dataDa") LocalDateTime dataDa,
                                                     @Param("dataA") LocalDateTime dataA);

    // Appuntamenti "attivi" (occupano davvero il calendario) in un periodo: usato sia per il controllo
    // di sovrapposizione in creazione, sia per il calcolo delle finestre libere.
    @Query("""
            SELECT a FROM AppuntamentoEntity a
            WHERE a.stato IN (com.biofitlab.app.appuntamenti.StatoAppuntamento.RICHIESTO,
                               com.biofitlab.app.appuntamenti.StatoAppuntamento.CONFERMATO)
            AND a.dataOraInizio < :dataA
            AND a.dataOraFine > :dataDa
            ORDER BY a.dataOraInizio ASC
            """)
    List<AppuntamentoEntity> findAttiviNelPeriodo(@Param("dataDa") LocalDateTime dataDa,
                                                  @Param("dataA") LocalDateTime dataA);
}