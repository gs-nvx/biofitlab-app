package com.biofitlab.app.gestionale.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "documento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer numero;

    @Column(nullable = false)
    private Integer anno;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @Column(name = "data_emissione", nullable = false)
    private LocalDate dataEmissione;

    @Column(name = "regime_forfettario", nullable = false)
    private boolean regimeForfettario;

    @Column(name = "applica_enpab", nullable = false)
    private boolean applicaEnpab;

    @Column(name = "aliquota_iva", precision = 5, scale = 2)
    private BigDecimal aliquotaIva;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal imponibile;

    @Column(name = "cassa_enpab", nullable = false, precision = 10, scale = 2)
    private BigDecimal cassaEnpab;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal iva;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal bollo;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totale;

    @Enumerated(EnumType.STRING)
    @Column(name = "stato_pagamento", nullable = false, length = 20)
    private StatoPagamento statoPagamento;

    @Column(name = "note_admin", columnDefinition = "TEXT")
    private String noteAdmin;

    @OneToMany(mappedBy = "documento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    @Builder.Default
    private List<DocumentoRigaEntity> righe = new ArrayList<>();
}