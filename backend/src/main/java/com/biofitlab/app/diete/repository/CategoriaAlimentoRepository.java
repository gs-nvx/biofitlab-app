package com.biofitlab.app.diete.repository;

import com.biofitlab.app.diete.entity.CategoriaAlimentoEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoriaAlimentoRepository extends JpaRepository<CategoriaAlimentoEntity, Long> {
}