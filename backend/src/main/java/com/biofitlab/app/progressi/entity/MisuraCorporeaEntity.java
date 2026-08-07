package com.biofitlab.app.progressi.entity;

import com.biofitlab.app.gestionale.entity.ClienteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "misura_corporea")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MisuraCorporeaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @Column(nullable = false)
    private LocalDate data;

    @Column(name = "peso_kg", precision = 6, scale = 2)
    private BigDecimal pesoKg;

    @Column(name = "circonferenza_vita", precision = 6, scale = 2)
    private BigDecimal circonferenzaVita;

    @Column(name = "circonferenza_fianchi", precision = 6, scale = 2)
    private BigDecimal circonferenzaFianchi;

    @Column(name = "circonferenza_braccio", precision = 6, scale = 2)
    private BigDecimal circonferenzaBraccio;

    @Column(name = "circonferenza_coscia", precision = 6, scale = 2)
    private BigDecimal circonferenzaCoscia;

    @Column(name = "percentuale_massa_grassa", precision = 5, scale = 2)
    private BigDecimal percentualeMassaGrassa;

    @Column(columnDefinition = "TEXT")
    private String note;
}