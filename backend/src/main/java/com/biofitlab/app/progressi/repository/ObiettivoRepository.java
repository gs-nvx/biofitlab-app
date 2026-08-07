package com.biofitlab.app.progressi.repository;

import com.biofitlab.app.progressi.entity.ObiettivoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObiettivoRepository extends JpaRepository<ObiettivoEntity, Long> {
    Page<ObiettivoEntity> findByClienteId(Long clienteId, Pageable pageable);
}