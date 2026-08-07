package com.biofitlab.app.diete.service;

import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.diete.repository.CategoriaAlimentoRepository;
import com.biofitlab.app.diete.dto.CategoriaAlimentoRequest;
import com.biofitlab.app.diete.dto.CategoriaAlimentoResponse;
import com.biofitlab.app.diete.entity.CategoriaAlimentoEntity;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoriaAlimentoService {

    private final CategoriaAlimentoRepository categoriaRepository;

    public CategoriaAlimentoService(CategoriaAlimentoRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public CategoriaAlimentoResponse creaCategoria(CategoriaAlimentoRequest request) {
        CategoriaAlimentoEntity categoria = CategoriaAlimentoEntity.builder()
                .nome(request.nome())
                .nutrienteRiferimento(request.nutrienteRiferimento())
                .build();
        return toResponse(categoriaRepository.save(categoria));
    }

    public CategoriaAlimentoResponse aggiornaCategoria(Long id, CategoriaAlimentoRequest request) {
        CategoriaAlimentoEntity categoria = findEntity(id);
        categoria.setNome(request.nome());
        categoria.setNutrienteRiferimento(request.nutrienteRiferimento());
        return toResponse(categoriaRepository.save(categoria));
    }

    public List<CategoriaAlimentoResponse> listaCategorie() {
        // Elenco di riferimento, tipicamente poche decine di voci: niente paginazione necessaria qui.
        return categoriaRepository.findAll().stream().map(this::toResponse).toList();
    }

    private CategoriaAlimentoEntity findEntity(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria non trovata: " + id));
    }

    private CategoriaAlimentoResponse toResponse(CategoriaAlimentoEntity c) {
        return new CategoriaAlimentoResponse(c.getId(), c.getNome(), c.getNutrienteRiferimento());
    }
}