package com.biofitlab.app.progressi.repository;

import com.biofitlab.app.progressi.entity.MisuraCorporeaEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MisuraCorporeaRepository extends JpaRepository<MisuraCorporeaEntity, Long> {

    Page<MisuraCorporeaEntity> findByClienteId(Long clienteId, Pageable pageable);

    Optional<MisuraCorporeaEntity> findFirstByClienteIdOrderByDataDesc(Long clienteId);
}