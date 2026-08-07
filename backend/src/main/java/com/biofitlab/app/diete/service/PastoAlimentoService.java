package com.biofitlab.app.diete.service;

import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.diete.repository.AlimentoRepository;
import com.biofitlab.app.diete.entity.NutrienteRiferimento;
import com.biofitlab.app.diete.repository.PastoAlimentoRepository;
import com.biofitlab.app.diete.dto.AlternativaAlimentoResponse;
import com.biofitlab.app.diete.entity.AlimentoEntity;
import com.biofitlab.app.diete.entity.CategoriaAlimentoEntity;
import com.biofitlab.app.diete.entity.PastoAlimentoEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@Service
public class PastoAlimentoService {

    private final PastoAlimentoRepository pastoAlimentoRepository;
    private final AlimentoRepository alimentoRepository;
    private final EquivalenzaNutrizionaleCalculator calculator;

    public PastoAlimentoService(PastoAlimentoRepository pastoAlimentoRepository,
                                AlimentoRepository alimentoRepository,
                                EquivalenzaNutrizionaleCalculator calculator) {
        this.pastoAlimentoRepository = pastoAlimentoRepository;
        this.alimentoRepository = alimentoRepository;
        this.calculator = calculator;
    }

    @Transactional(readOnly = true)
    public List<AlternativaAlimentoResponse> calcolaAlternative(Long pastoAlimentoId) {
        PastoAlimentoEntity base = pastoAlimentoRepository.findByIdWithAlimentoECategoria(pastoAlimentoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pasto-alimento non trovato: " + pastoAlimentoId));

        AlimentoEntity alimentoBase = base.getAlimento();
        CategoriaAlimentoEntity categoria = alimentoBase.getCategoria();
        BigDecimal quantitaBase = base.getQuantita();

        List<AlimentoEntity> candidati = alimentoRepository.findByCategoriaIdAndIdNot(
                categoria.getId(), alimentoBase.getId());

        return candidati.stream()
                .map(alt -> costruisciAlternativa(categoria.getNutrienteRiferimento(), alimentoBase, alt, quantitaBase))
                .filter(Objects::nonNull)
                .toList();
    }

    private AlternativaAlimentoResponse costruisciAlternativa(NutrienteRiferimento nutriente,
                                                              AlimentoEntity base,
                                                              AlimentoEntity alternativo,
                                                              BigDecimal quantitaBase) {
        BigDecimal quantitaEquivalente = calculator.calcolaQuantitaEquivalente(nutriente, base, alternativo, quantitaBase);
        if (quantitaEquivalente == null) {
            // Alimento escluso: nutriente di riferimento a 0, non e' un'alternativa significativa in questa categoria.
            return null;
        }

        BigDecimal kcalRisultanti = calculator.calcolaKcalRisultanti(alternativo, quantitaEquivalente);

        return new AlternativaAlimentoResponse(
                alternativo.getId(), alternativo.getNome(), quantitaEquivalente, kcalRisultanti
        );
    }
}