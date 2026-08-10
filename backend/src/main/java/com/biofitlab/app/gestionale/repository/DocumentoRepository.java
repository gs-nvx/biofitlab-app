package com.biofitlab.app.gestionale.repository;

import com.biofitlab.app.gestionale.entity.StatoPagamento;
import com.biofitlab.app.gestionale.entity.DocumentoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

public interface DocumentoRepository extends JpaRepository<DocumentoEntity, Long> {

    @Query("""
            SELECT d FROM DocumentoEntity d
            WHERE (:clienteId IS NULL OR d.cliente.id = :clienteId)
            AND (:statoPagamento IS NULL OR d.statoPagamento = :statoPagamento)
            AND (:anno IS NULL OR d.anno = :anno)
            AND (:dataDa IS NULL OR d.dataEmissione >= :dataDa)
            AND (:dataA IS NULL OR d.dataEmissione <= :dataA)
            """)
    Page<DocumentoEntity> search(@Param("clienteId") Long clienteId,
                                 @Param("statoPagamento") StatoPagamento statoPagamento,
                                 @Param("anno") Integer anno,
                                 @Param("dataDa") LocalDate dataDa,
                                 @Param("dataA") LocalDate dataA,
                                 Pageable pageable);

    @Query("""
            SELECT d FROM DocumentoEntity d
            LEFT JOIN FETCH d.righe r
            LEFT JOIN FETCH r.acquistoPacchetto ap
            LEFT JOIN FETCH ap.pacchetto
            WHERE d.id = :id
            """)
    Optional<DocumentoEntity> findByIdWithRighe(@Param("id") Long id);

    @Query("SELECT COALESCE(MAX(d.numero), 0) FROM DocumentoEntity d WHERE d.anno = :anno")
    int findMaxNumeroByAnno(@Param("anno") int anno);

    @Query("""
            SELECT COALESCE(SUM(d.totale), 0) FROM DocumentoEntity d
            WHERE (:dataDa IS NULL OR d.dataEmissione >= :dataDa)
            AND (:dataA IS NULL OR d.dataEmissione <= :dataA)
            AND (:statoPagamento IS NULL OR d.statoPagamento = :statoPagamento)
            """)
    BigDecimal sommaTotalePeriodo(@Param("dataDa") LocalDate dataDa,
                                  @Param("dataA") LocalDate dataA,
                                  @Param("statoPagamento") StatoPagamento statoPagamento);

    @Query("""
            SELECT COUNT(d) FROM DocumentoEntity d
            WHERE (:dataDa IS NULL OR d.dataEmissione >= :dataDa)
            AND (:dataA IS NULL OR d.dataEmissione <= :dataA)
            """)
    long contaDocumentiPeriodo(@Param("dataDa") LocalDate dataDa, @Param("dataA") LocalDate dataA);
}