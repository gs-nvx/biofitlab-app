package com.biofitlab.app.allenamenti.repository;

import com.biofitlab.app.allenamenti.entity.EsecuzioneGiornoEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EsecuzioneGiornoRepository extends JpaRepository<EsecuzioneGiornoEntity, Long> {
    Page<EsecuzioneGiornoEntity> findByClienteId(Long clienteId, Pageable pageable);
    boolean existsByGiornoIdAndClienteIdAndData(Long giornoId, Long clienteId, java.time.LocalDate data);
}