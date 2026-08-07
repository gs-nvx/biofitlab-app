package com.biofitlab.app.progressi.entity;

import com.biofitlab.app.gestionale.entity.ClienteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "obiettivo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ObiettivoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TipoObiettivo tipo;

    @Column(name = "valore_target", precision = 8, scale = 2)
    private BigDecimal valoreTarget;

    @Column(name = "unita_misura", length = 20)
    private String unitaMisura;

    @Column(name = "data_creazione", nullable = false)
    private LocalDate dataCreazione;

    @Column(name = "data_target")
    private LocalDate dataTarget;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatoObiettivo stato;

    @Column(columnDefinition = "TEXT")
    private String note;

    @PrePersist
    protected void onCreate() {
        if (this.dataCreazione == null) {
            this.dataCreazione = LocalDate.now();
        }
    }
}