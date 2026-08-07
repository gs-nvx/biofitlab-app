package com.biofitlab.app.allenamenti.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "giorno_allenamento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GiornoAllenamentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scheda_id", nullable = false)
    private SchedaAllenamentoEntity scheda;

    @Column(name = "nome_giorno", length = 100)
    private String nomeGiorno;

    @Enumerated(EnumType.STRING)
    @Column(name = "giorno_settimana", length = 20)
    private GiornoSettimana giornoSettimana;

    @OneToMany(mappedBy = "giorno", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordine ASC")
    @Builder.Default
    private List<EsercizioGiornoEntity> esercizi = new ArrayList<>();
}