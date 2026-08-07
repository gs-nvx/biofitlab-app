package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.ValutazioneFeedback;

import java.time.LocalDateTime;

public record FeedbackDietaResponse(
        Long id,
        Long pastoId,
        Long giornoId,
        String testo,
        ValutazioneFeedback valutazione,
        LocalDateTime data
) {
}