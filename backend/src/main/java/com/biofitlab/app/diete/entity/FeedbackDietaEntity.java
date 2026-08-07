package com.biofitlab.app.diete.entity;

import com.biofitlab.app.gestionale.entity.ClienteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "feedback_dieta")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackDietaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pasto_id")
    private PastoEntity pasto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "giorno_id")
    private GiornoPianoEntity giorno;

    @Column(columnDefinition = "TEXT")
    private String testo;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private ValutazioneFeedback valutazione;

    @Column(nullable = false)
    private LocalDateTime data;
}