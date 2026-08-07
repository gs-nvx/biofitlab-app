package com.biofitlab.app.diete.service;

import com.biofitlab.app.diete.entity.NutrienteRiferimento;
import com.biofitlab.app.diete.entity.AlimentoEntity;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class EquivalenzaNutrizionaleCalculator {

    private static final BigDecimal CINQUE = BigDecimal.valueOf(5);
    private static final BigDecimal CENTO = BigDecimal.valueOf(100);

    /**
     * Calcola la quantita' equivalente di {alimentoAlternativo} rispetto a {quantitaBase}
     * grammi di {alimentoBase}, mantenendo costante il nutriente di riferimento della categoria.
     * Ritorna null se l'alternativa non e' calcolabile (nutriente di riferimento a 0 nell'alternativa).
     */
    public BigDecimal calcolaQuantitaEquivalente(NutrienteRiferimento nutrienteRiferimento,
                                                 AlimentoEntity alimentoBase,
                                                 AlimentoEntity alimentoAlternativo,
                                                 BigDecimal quantitaBase) {
        if (nutrienteRiferimento == NutrienteRiferimento.LIBERA) {
            return arrotondaAi5Grammi(quantitaBase);
        }

        BigDecimal valoreBase = valoreNutriente(nutrienteRiferimento, alimentoBase);
        BigDecimal valoreAlternativo = valoreNutriente(nutrienteRiferimento, alimentoAlternativo);

        if (valoreAlternativo == null || valoreAlternativo.compareTo(BigDecimal.ZERO) == 0) {
            return null;
        }

        BigDecimal quantitaEquivalente = quantitaBase
                .multiply(valoreBase)
                .divide(valoreAlternativo, 4, RoundingMode.HALF_UP);

        return arrotondaAi5Grammi(quantitaEquivalente);
    }

    public BigDecimal calcolaKcalRisultanti(AlimentoEntity alimento, BigDecimal quantita) {
        return alimento.getKcal100g()
                .multiply(quantita)
                .divide(CENTO, 1, RoundingMode.HALF_UP);
    }

    private BigDecimal valoreNutriente(NutrienteRiferimento nutriente, AlimentoEntity alimento) {
        return switch (nutriente) {
            case PROTEINE -> alimento.getProteine100g();
            case CARBOIDRATI -> alimento.getCarboidrati100g();
            case LIPIDI -> alimento.getLipidi100g();
            case LIBERA -> null;
        };
    }

    private BigDecimal arrotondaAi5Grammi(BigDecimal valore) {
        return valore.divide(CINQUE, 0, RoundingMode.HALF_UP).multiply(CINQUE);
    }
}