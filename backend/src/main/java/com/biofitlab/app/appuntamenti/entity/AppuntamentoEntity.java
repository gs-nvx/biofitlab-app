package com.biofitlab.app.appuntamenti.entity;

import com.biofitlab.app.appuntamenti.StatoAppuntamento;
import com.biofitlab.app.appuntamenti.TipoAppuntamento;
import com.biofitlab.app.gestionale.entity.AcquistoPacchettoEntity;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "appuntamento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppuntamentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    private ClienteEntity cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "acquisto_pacchetto_id")
    private AcquistoPacchettoEntity acquistoPacchetto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TipoAppuntamento tipo;

    @Column(name = "data_ora_inizio", nullable = false)
    private LocalDateTime dataOraInizio;

    @Column(name = "data_ora_fine", nullable = false)
    private LocalDateTime dataOraFine;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatoAppuntamento stato;

    @Column(columnDefinition = "TEXT")
    private String note;
}