package com.biofitlab.app.diete.dto;

import com.biofitlab.app.diete.entity.ValutazioneFeedback;

public record FeedbackDietaRequest(
        Long pastoId,
        Long giornoId,
        String testo,
        ValutazioneFeedback valutazione
) {
}