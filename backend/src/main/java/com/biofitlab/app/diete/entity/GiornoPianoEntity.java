package com.biofitlab.app.diete.entity;

import com.biofitlab.app.allenamenti.entity.GiornoSettimana;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "giorno_piano")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GiornoPianoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "piano_id", nullable = false)
    private PianoAlimentareEntity piano;

    @Enumerated(EnumType.STRING)
    @Column(name = "giorno_settimana", length = 20)
    private GiornoSettimana giornoSettimana;

    @Column(name = "note_giorno", columnDefinition = "TEXT")
    private String noteGiorno;

    @OneToMany(mappedBy = "giorno", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordine ASC")
    @Builder.Default
    private List<PastoEntity> pasti = new ArrayList<>();
}