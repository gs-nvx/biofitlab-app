package com.biofitlab.app.allenamenti.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "esercizio_giorno")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EsercizioGiornoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "giorno_id", nullable = false)
    private GiornoAllenamentoEntity giorno;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "esercizio_id", nullable = false)
    private EsercizioEntity esercizio;

    private Integer ordine;
    private Integer serie;

    @Column(length = 20)
    private String ripetizioni;

    @Column(name = "carico_kg", precision = 6, scale = 2)
    private BigDecimal caricoKg;

    @Column(name = "tempo_riposo_secondi")
    private Integer tempoRiposoSecondi;

    @Column(name = "note_admin", columnDefinition = "TEXT")
    private String noteAdmin;

    @Column(name = "progressione_automatica", nullable = false)
    @Builder.Default
    private boolean progressioneAutomatica = false;

    @Column(name = "incremento_kg", precision = 5, scale = 2)
    private BigDecimal incrementoKg;
}