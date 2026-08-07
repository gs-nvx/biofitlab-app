package com.biofitlab.app.allenamenti.entity;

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
@Table(name = "feedback_allenamento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackAllenamentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "esercizio_giorno_id")
    private EsercizioGiornoEntity esercizioGiorno;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "giorno_id")
    private GiornoAllenamentoEntity giorno;

    @Column(columnDefinition = "TEXT")
    private String testo;

    @Column(name = "rpe_percepito")
    private Integer rpePercepito;

    @Column(name = "carico_effettivo", precision = 6, scale = 2)
    private BigDecimal caricoEffettivo;

    @Column(nullable = false)
    private LocalDateTime data;
}