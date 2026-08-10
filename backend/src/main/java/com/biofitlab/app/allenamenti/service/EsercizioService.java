package com.biofitlab.app.allenamenti.service;

import com.biofitlab.app.allenamenti.dto.EsercizioRequest;
import com.biofitlab.app.allenamenti.dto.EsercizioResponse;
import com.biofitlab.app.allenamenti.entity.EsercizioEntity;
import com.biofitlab.app.allenamenti.entity.GruppoMuscolare;
import com.biofitlab.app.allenamenti.repository.EsercizioRepository;
import com.biofitlab.app.common.FileStorageService;
import com.biofitlab.app.common.PageResponse;
import com.biofitlab.app.common.ResourceNotFoundException;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class EsercizioService {

    private static final String VIDEO_SUBDIR = "esercizi";

    private final EsercizioRepository esercizioRepository;
    private final FileStorageService fileStorageService;

    public EsercizioService(EsercizioRepository esercizioRepository, FileStorageService fileStorageService) {
        this.esercizioRepository = esercizioRepository;
        this.fileStorageService = fileStorageService;
    }

    public EsercizioResponse creaEsercizio(EsercizioRequest request) {
        EsercizioEntity esercizio = EsercizioEntity.builder()
                .nome(request.nome())
                .gruppoMuscolare(request.gruppoMuscolare())
                .descrizione(request.descrizione())
                .attrezzaturaRichiesta(request.attrezzaturaRichiesta())
                .build();
        return toResponse(esercizioRepository.save(esercizio));
    }

    public EsercizioResponse aggiornaEsercizio(Long id, EsercizioRequest request) {
        EsercizioEntity esercizio = findEntity(id);
        esercizio.setNome(request.nome());
        esercizio.setGruppoMuscolare(request.gruppoMuscolare());
        esercizio.setDescrizione(request.descrizione());
        esercizio.setAttrezzaturaRichiesta(request.attrezzaturaRichiesta());
        return toResponse(esercizioRepository.save(esercizio));
    }

    public PageResponse<EsercizioResponse> cercaEsercizi(String nome,
                                                         GruppoMuscolare gruppoMuscolare,
                                                         String attrezzatura,
                                                         Pageable pageable) {
        return PageResponse.from(
                esercizioRepository.search(nome, gruppoMuscolare, attrezzatura, pageable).map(this::toResponse)
        );
    }

    public EsercizioResponse getEsercizio(Long id) {
        return toResponse(findEntity(id));
    }

    public void eliminaEsercizio(Long id) {
        esercizioRepository.delete(findEntity(id));
    }

    public void caricaVideo(Long id, MultipartFile file) {
        EsercizioEntity esercizio = findEntity(id);
        String relativePath = fileStorageService.store(file, VIDEO_SUBDIR + "/" + id);
        esercizio.setVideoPath(relativePath);
        esercizioRepository.save(esercizio);
    }

    public InputStream scaricaVideo(Long id) {
        EsercizioEntity esercizio = findEntity(id);
        if (esercizio.getVideoPath() == null) {
            throw new ResourceNotFoundException("Nessun video disponibile per l'esercizio " + id);
        }
        return fileStorageService.load(esercizio.getVideoPath());
    }

    private EsercizioEntity findEntity(Long id) {
        return esercizioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Esercizio non trovato: " + id));
    }

    private EsercizioResponse toResponse(EsercizioEntity e) {
        return new EsercizioResponse(
                e.getId(), e.getNome(), e.getGruppoMuscolare(), e.getDescrizione(),
                e.getVideoPath() != null, e.getAttrezzaturaRichiesta()
        );
    }
}