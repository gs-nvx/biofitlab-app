package com.biofitlab.app.diete.repository;

import com.biofitlab.app.diete.entity.AlimentoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AlimentoRepository extends JpaRepository<AlimentoEntity, Long> {

    @Query(value = "SELECT a FROM AlimentoEntity a JOIN FETCH a.categoria",
            countQuery = "SELECT count(a) FROM AlimentoEntity a")
    Page<AlimentoEntity> findAllWithCategoria(Pageable pageable);

    @Query("SELECT a FROM AlimentoEntity a JOIN FETCH a.categoria WHERE a.id = :id")
    Optional<AlimentoEntity> findByIdWithCategoria(@Param("id") Long id);

    @Query("""
            SELECT a FROM AlimentoEntity a JOIN FETCH a.categoria
            WHERE a.categoria.id = :categoriaId AND a.id <> :idEscluso
            """)
    List<AlimentoEntity> findByCategoriaIdAndIdNot(@Param("categoriaId") Long categoriaId,
                                                   @Param("idEscluso") Long idEscluso);

    @Query(value = """
            SELECT a FROM AlimentoEntity a JOIN FETCH a.categoria
            WHERE (:nome IS NULL OR LOWER(a.nome) LIKE LOWER(CONCAT('%', :nome, '%')))
            AND (:categoriaId IS NULL OR a.categoria.id = :categoriaId)
            """,
            countQuery = """
            SELECT count(a) FROM AlimentoEntity a
            WHERE (:nome IS NULL OR LOWER(a.nome) LIKE LOWER(CONCAT('%', :nome, '%')))
            AND (:categoriaId IS NULL OR a.categoria.id = :categoriaId)
            """)
    Page<AlimentoEntity> search(@Param("nome") String nome,
                                @Param("categoriaId") Long categoriaId,
                                Pageable pageable);
}