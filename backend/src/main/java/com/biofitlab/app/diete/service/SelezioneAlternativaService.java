package com.biofitlab.app.diete.service;

import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.diete.dto.SelezioneAlternativaRequest;
import com.biofitlab.app.diete.dto.SelezioneAlternativaResponse;
import com.biofitlab.app.diete.entity.AlimentoEntity;
import com.biofitlab.app.diete.entity.NutrienteRiferimento;
import com.biofitlab.app.diete.entity.PastoAlimentoEntity;
import com.biofitlab.app.diete.repository.AlimentoRepository;
import com.biofitlab.app.diete.repository.PastoAlimentoRepository;
import com.biofitlab.app.diete.entity.SelezioneAlternativaEntity;
import com.biofitlab.app.diete.repository.SelezioneAlternativaRepository;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;


@Service
public class SelezioneAlternativaService {

    private final SelezioneAlternativaRepository selezioneRepository;
    private final PastoAlimentoRepository pastoAlimentoRepository;
    private final AlimentoRepository alimentoRepository;
    private final ClienteRepository clienteRepository;
    private final EquivalenzaNutrizionaleCalculator calculator;

    public SelezioneAlternativaService(SelezioneAlternativaRepository selezioneRepository,
                                       PastoAlimentoRepository pastoAlimentoRepository,
                                       AlimentoRepository alimentoRepository,
                                       ClienteRepository clienteRepository,
                                       EquivalenzaNutrizionaleCalculator calculator) {
        this.selezioneRepository = selezioneRepository;
        this.pastoAlimentoRepository = pastoAlimentoRepository;
        this.alimentoRepository = alimentoRepository;
        this.clienteRepository = clienteRepository;
        this.calculator = calculator;
    }

    @Transactional
    public SelezioneAlternativaResponse creaSelezione(String emailUtente, SelezioneAlternativaRequest request) {
        ClienteEntity cliente = clienteRepository.findByUtenteEmail(emailUtente)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente non trovato per l'utente corrente"));

        PastoAlimentoEntity pastoAlimento = pastoAlimentoRepository.findByIdWithAlimentoECategoria(request.pastoAlimentoId())
                .orElseThrow(() -> new ResourceNotFoundException("Pasto-alimento non trovato: " + request.pastoAlimentoId()));

        AlimentoEntity alimentoScelto = alimentoRepository.findByIdWithCategoria(request.alimentoSceltoId())
                .orElseThrow(() -> new ResourceNotFoundException("Alimento non trovato: " + request.alimentoSceltoId()));

        AlimentoEntity alimentoBase = pastoAlimento.getAlimento();
        NutrienteRiferimento nutriente = alimentoBase.getCategoria().getNutrienteRiferimento();

        // Ricalcoliamo la quantita' server-side: non ci fidiamo di un valore eventualmente inviato dal client.
        BigDecimal quantitaScelta = calculator.calcolaQuantitaEquivalente(
                nutriente, alimentoBase, alimentoScelto, pastoAlimento.getQuantita());

        if (quantitaScelta == null) {
            throw new IllegalArgumentException(
                    "L'alimento selezionato non e' una alternativa valida per questa categoria");
        }

        SelezioneAlternativaEntity selezione = SelezioneAlternativaEntity.builder()
                .pastoAlimento(pastoAlimento)
                .cliente(cliente)
                .alimentoScelto(alimentoScelto)
                .quantitaScelta(quantitaScelta)
                .data(LocalDateTime.now())
                .build();

        SelezioneAlternativaEntity salvata = selezioneRepository.save(selezione);

        return new SelezioneAlternativaResponse(
                salvata.getId(),
                pastoAlimento.getId(),
                alimentoScelto.getId(),
                alimentoScelto.getNome(),
                salvata.getQuantitaScelta(),
                salvata.getData()
        );
    }
}