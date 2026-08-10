package com.biofitlab.app.allenamenti.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "esercizio")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EsercizioEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "gruppo_muscolare", length = 20)
    private GruppoMuscolare gruppoMuscolare;

    @Column(columnDefinition = "TEXT")
    private String descrizione;

    @Column(name = "video_path")
    private String videoPath;

    @Column(name = "attrezzatura_richiesta", length = 150)
    private String attrezzaturaRichiesta;

}