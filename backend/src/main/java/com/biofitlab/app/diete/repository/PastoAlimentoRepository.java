package com.biofitlab.app.diete.repository;

import com.biofitlab.app.diete.entity.PastoAlimentoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PastoAlimentoRepository extends JpaRepository<PastoAlimentoEntity, Long> {

    @Query("""
            SELECT p FROM PastoAlimentoEntity p
            JOIN FETCH p.alimento a
            JOIN FETCH a.categoria
            WHERE p.id = :id
            """)
    Optional<PastoAlimentoEntity> findByIdWithAlimentoECategoria(@Param("id") Long id);
}