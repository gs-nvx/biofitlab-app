package com.biofitlab.app.diete.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pasto")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PastoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "giorno_id", nullable = false)
    private GiornoPianoEntity giorno;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_pasto", nullable = false, length = 20)
    private TipoPasto tipoPasto;

    private Integer ordine;

    @OneToMany(mappedBy = "pasto", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    @Builder.Default
    private List<PastoAlimentoEntity> alimenti = new ArrayList<>();
}