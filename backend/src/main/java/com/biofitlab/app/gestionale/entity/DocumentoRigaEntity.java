package com.biofitlab.app.gestionale.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "documento_riga")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentoRigaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "documento_id", nullable = false)
    private DocumentoEntity documento;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "acquisto_pacchetto_id", nullable = false, unique = true)
    private AcquistoPacchettoEntity acquistoPacchetto;

    @Column(length = 255)
    private String descrizione;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal importo;
}