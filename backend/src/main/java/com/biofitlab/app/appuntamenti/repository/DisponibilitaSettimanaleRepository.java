package com.biofitlab.app.appuntamenti.repository;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;
import com.biofitlab.app.appuntamenti.entity.DisponibilitaSettimanaleEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DisponibilitaSettimanaleRepository extends JpaRepository<DisponibilitaSettimanaleEntity, Long> {
    List<DisponibilitaSettimanaleEntity> findByGiornoSettimanaOrderByOraInizioAsc(GiornoSettimana giornoSettimana);
}