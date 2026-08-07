package com.biofitlab.app.diete.entity;

import com.biofitlab.app.gestionale.entity.ClienteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "selezione_alternativa")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SelezioneAlternativaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pasto_alimento_id", nullable = false)
    private PastoAlimentoEntity pastoAlimento;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alimento_scelto_id", nullable = false)
    private AlimentoEntity alimentoScelto;

    @Column(name = "quantita_scelta", nullable = false, precision = 6, scale = 2)
    private BigDecimal quantitaScelta;

    @Column(nullable = false)
    private LocalDateTime data;
}