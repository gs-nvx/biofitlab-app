package com.biofitlab.app.diete.service;

import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.diete.repository.AlimentoRepository;
import com.biofitlab.app.diete.repository.CategoriaAlimentoRepository;
import com.biofitlab.app.diete.dto.AlimentoRequest;
import com.biofitlab.app.diete.dto.AlimentoResponse;
import com.biofitlab.app.diete.entity.AlimentoEntity;
import com.biofitlab.app.diete.entity.CategoriaAlimentoEntity;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class AlimentoService {

    private static final String ALIMENTO_NON_TROVATO_MSG = "Alimento non trovato: ";

    private final AlimentoRepository alimentoRepository;
    private final CategoriaAlimentoRepository categoriaRepository;

    public AlimentoService(AlimentoRepository alimentoRepository, CategoriaAlimentoRepository categoriaRepository) {
        this.alimentoRepository = alimentoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public AlimentoResponse creaAlimento(AlimentoRequest request) {
        CategoriaAlimentoEntity categoria = findCategoria(request.categoriaId());

        AlimentoEntity alimento = AlimentoEntity.builder()
                .nome(request.nome())
                .categoria(categoria)
                .kcal100g(request.kcal100g())
                .proteine100g(request.proteine100g())
                .carboidrati100g(request.carboidrati100g())
                .lipidi100g(request.lipidi100g())
                .build();

        return toResponse(alimentoRepository.save(alimento));
    }

    @Transactional
    public AlimentoResponse aggiornaAlimento(Long id, AlimentoRequest request) {
        AlimentoEntity alimento = alimentoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(ALIMENTO_NON_TROVATO_MSG + id));

        alimento.setNome(request.nome());
        alimento.setCategoria(findCategoria(request.categoriaId()));
        alimento.setKcal100g(request.kcal100g());
        alimento.setProteine100g(request.proteine100g());
        alimento.setCarboidrati100g(request.carboidrati100g());
        alimento.setLipidi100g(request.lipidi100g());

        return toResponse(alimentoRepository.save(alimento));
    }

    public PageResponse<AlimentoResponse> cercaAlimenti(String nome, Long categoriaId, Pageable pageable) {
        return PageResponse.from(alimentoRepository.search(nome, categoriaId, pageable).map(this::toResponse));
    }

    public AlimentoResponse getAlimento(Long id) {
        return toResponse(alimentoRepository.findByIdWithCategoria(id)
                .orElseThrow(() -> new ResourceNotFoundException(ALIMENTO_NON_TROVATO_MSG + id)));
    }

    public void eliminaAlimento(Long id) {
        AlimentoEntity alimento = alimentoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(ALIMENTO_NON_TROVATO_MSG + id));
        alimentoRepository.delete(alimento);
    }

    private CategoriaAlimentoEntity findCategoria(Long categoriaId) {
        return categoriaRepository.findById(categoriaId)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria non trovata: " + categoriaId));
    }

    private AlimentoResponse toResponse(AlimentoEntity a) {
        return new AlimentoResponse(
                a.getId(), a.getNome(), a.getCategoria().getId(), a.getCategoria().getNome(),
                a.getKcal100g(), a.getProteine100g(), a.getCarboidrati100g(), a.getLipidi100g()
        );
    }
}