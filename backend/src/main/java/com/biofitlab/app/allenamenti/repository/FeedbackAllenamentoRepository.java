package com.biofitlab.app.allenamenti.repository;

import com.biofitlab.app.allenamenti.entity.FeedbackAllenamentoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeedbackAllenamentoRepository extends JpaRepository<FeedbackAllenamentoEntity, Long> {
    Page<FeedbackAllenamentoEntity> findByClienteId(Long clienteId, Pageable pageable);
}