package com.biofitlab.app.diete.entity;

import com.biofitlab.app.gestionale.entity.ClienteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "piano_alimentare")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PianoAlimentareEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    private ClienteEntity cliente;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(name = "data_inizio")
    private LocalDate dataInizio;

    @Column(name = "data_fine")
    private LocalDate dataFine;

    @Column(name = "note_generali", columnDefinition = "TEXT")
    private String noteGenerali;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatoPiano stato;

    @Column(name = "is_template", nullable = false)
    @Builder.Default
    private boolean isTemplate = false;

    @OneToMany(mappedBy = "piano", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    @Builder.Default
    private List<GiornoPianoEntity> giorni = new ArrayList<>();
}