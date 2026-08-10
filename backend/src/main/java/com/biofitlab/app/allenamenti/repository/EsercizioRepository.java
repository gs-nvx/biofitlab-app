package com.biofitlab.app.allenamenti.repository;

import com.biofitlab.app.allenamenti.entity.EsercizioEntity;
import com.biofitlab.app.allenamenti.entity.GruppoMuscolare;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EsercizioRepository extends JpaRepository<EsercizioEntity, Long> {

    @Query("""
            SELECT e FROM EsercizioEntity e
            WHERE (:nome IS NULL OR LOWER(e.nome) LIKE LOWER(CONCAT('%', :nome, '%')))
            AND (:gruppoMuscolare IS NULL OR e.gruppoMuscolare = :gruppoMuscolare)
            AND (:attrezzatura IS NULL OR LOWER(e.attrezzaturaRichiesta) LIKE LOWER(CONCAT('%', :attrezzatura, '%')))
            """)
    Page<EsercizioEntity> search(@Param("nome") String nome,
                                 @Param("gruppoMuscolare") GruppoMuscolare gruppoMuscolare,
                                 @Param("attrezzatura") String attrezzatura,
                                 Pageable pageable);

}