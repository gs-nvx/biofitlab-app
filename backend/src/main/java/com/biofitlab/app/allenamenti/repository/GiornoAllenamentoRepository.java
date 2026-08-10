package com.biofitlab.app.allenamenti.repository;

import com.biofitlab.app.allenamenti.entity.GiornoAllenamentoEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GiornoAllenamentoRepository extends JpaRepository<GiornoAllenamentoEntity, Long> {
}