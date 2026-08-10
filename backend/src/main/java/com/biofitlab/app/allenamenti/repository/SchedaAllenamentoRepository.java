package com.biofitlab.app.allenamenti.repository;

import com.biofitlab.app.allenamenti.entity.SchedaAllenamentoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SchedaAllenamentoRepository extends JpaRepository<SchedaAllenamentoEntity, Long> {

    Page<SchedaAllenamentoEntity> findByClienteId(Long clienteId, Pageable pageable);

    @Query("""
            SELECT s FROM SchedaAllenamentoEntity s
            WHERE s.cliente.id = :clienteId AND s.stato = com.biofitlab.app.allenamenti.entity.StatoScheda.ATTIVA
            ORDER BY s.dataInizio DESC
            """)
    Optional<SchedaAllenamentoEntity> findCorrenteByClienteId(@Param("clienteId") Long clienteId);

    Page<SchedaAllenamentoEntity> findByIsTemplateTrue(Pageable pageable);
}