package com.biofitlab.app.diete.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "pasto_alimento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PastoAlimentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pasto_id", nullable = false)
    private PastoEntity pasto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alimento_id", nullable = false)
    private AlimentoEntity alimento;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal quantita;
}