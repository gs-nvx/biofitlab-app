package com.biofitlab.app.gestionale.entity;

import com.biofitlab.app.auth.entity.UtenteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "cliente")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClienteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utente_id", nullable = false, unique = true)
    private UtenteEntity utente;

    @Column(name = "data_inizio_collaborazione")
    private LocalDate dataInizioCollaborazione;

    @Column(name = "note_admin", columnDefinition = "TEXT")
    private String noteAdmin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatoCliente stato;

    @Column(name = "codice_fiscale", length = 16)
    private String codiceFiscale;

    @Column(name = "partita_iva", length = 11)
    private String partitaIva;

    @Column(length = 255)
    private String indirizzo;

    @Column(length = 100)
    private String citta;

    @Column(length = 10)
    private String cap;

    @Column(length = 2)
    private String provincia;

    @Column(length = 255)
    private String pec;

    @Column(name = "codice_sdi", length = 7)
    private String codiceSdi;
}