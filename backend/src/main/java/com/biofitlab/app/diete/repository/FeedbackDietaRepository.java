package com.biofitlab.app.diete.repository;

import com.biofitlab.app.diete.entity.FeedbackDietaEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeedbackDietaRepository extends JpaRepository<FeedbackDietaEntity, Long> {
    Page<FeedbackDietaEntity> findByClienteId(Long clienteId, Pageable pageable);
}