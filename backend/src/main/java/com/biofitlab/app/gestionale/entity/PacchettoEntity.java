package com.biofitlab.app.gestionale.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "pacchetto")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PacchettoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descrizione;

    @Column(name = "prezzo_listino", nullable = false, precision = 8, scale = 2)
    private BigDecimal prezzoListino;

    @Column(name = "dicitura_fattura", length = 255)
    private String diciturafattura;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_consumo", nullable = false, length = 20)
    private TipoConsumoPacchetto tipoConsumo;

    @Column(name = "numero_incontri_inclusi")
    private Integer numeroIncontriInclusi;

    @Column(name = "durata_mesi")
    private Integer durataMesi;
}