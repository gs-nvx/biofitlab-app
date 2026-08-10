package com.biofitlab.app.gestionale.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "acquisto_pacchetto")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AcquistoPacchettoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pacchetto_id", nullable = false)
    private PacchettoEntity pacchetto;

    @Column(name = "prezzo_pattuito", nullable = false, precision = 8, scale = 2)
    private BigDecimal prezzoPattuito;

    @Column(name = "data_acquisto", nullable = false)
    private LocalDate dataAcquisto;

    @Column(name = "incontri_residui")
    private Integer incontriResidui;

    @Column(name = "data_scadenza")
    private LocalDate dataScadenza;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatoAcquisto stato;
}