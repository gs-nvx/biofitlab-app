package com.biofitlab.app.appuntamenti.service;

import com.biofitlab.app.appuntamenti.dto.DisponibilitaSettimanaleRequest;
import com.biofitlab.app.appuntamenti.dto.DisponibilitaSettimanaleResponse;
import com.biofitlab.app.appuntamenti.entity.DisponibilitaSettimanaleEntity;
import com.biofitlab.app.appuntamenti.repository.DisponibilitaSettimanaleRepository;
import com.biofitlab.app.common.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DisponibilitaSettimanaleService {

    private final DisponibilitaSettimanaleRepository repository;

    public DisponibilitaSettimanaleService(DisponibilitaSettimanaleRepository repository) {
        this.repository = repository;
    }

    public DisponibilitaSettimanaleResponse crea(DisponibilitaSettimanaleRequest request) {
        if (!request.oraInizio().isBefore(request.oraFine())) {
            throw new IllegalArgumentException("oraInizio deve essere precedente a oraFine");
        }
        DisponibilitaSettimanaleEntity entity = DisponibilitaSettimanaleEntity.builder()
                .giornoSettimana(request.giornoSettimana())
                .oraInizio(request.oraInizio())
                .oraFine(request.oraFine())
                .build();
        return toResponse(repository.save(entity));
    }

    public void elimina(Long id) {
        DisponibilitaSettimanaleEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disponibilita' non trovata: " + id));
        repository.delete(entity);
    }

    public List<DisponibilitaSettimanaleResponse> lista() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    private DisponibilitaSettimanaleResponse toResponse(DisponibilitaSettimanaleEntity e) {
        return new DisponibilitaSettimanaleResponse(e.getId(), e.getGiornoSettimana(), e.getOraInizio(), e.getOraFine());
    }
}