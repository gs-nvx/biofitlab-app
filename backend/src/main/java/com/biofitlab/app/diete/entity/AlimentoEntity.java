package com.biofitlab.app.diete.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "alimento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlimentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaAlimentoEntity categoria;

    @Column(name = "kcal_100g", nullable = false, precision = 6, scale = 2)
    private BigDecimal kcal100g;

    @Column(name = "proteine_100g", nullable = false, precision = 6, scale = 2)
    private BigDecimal proteine100g;

    @Column(name = "carboidrati_100g", nullable = false, precision = 6, scale = 2)
    private BigDecimal carboidrati100g;

    @Column(name = "lipidi_100g", nullable = false, precision = 6, scale = 2)
    private BigDecimal lipidi100g;
}