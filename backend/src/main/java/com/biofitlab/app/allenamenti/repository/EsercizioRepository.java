package com.biofitlab.app.allenamenti.repository;

import com.biofitlab.app.allenamenti.entity.EsercizioEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EsercizioRepository extends JpaRepository<EsercizioEntity, Long> {
}