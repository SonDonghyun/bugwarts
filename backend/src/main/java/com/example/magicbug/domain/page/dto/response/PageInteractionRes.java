package com.example.magicbug.domain.page.dto.response;

import com.example.magicbug.domain.interaction.entity.Interaction;

public record PageInteractionRes(
    String interactionId,
    String action
) {
    public static PageInteractionRes from(Interaction interaction) {
        return new PageInteractionRes(
            String.valueOf(interaction.getId()),
            interaction.getAction()
        );
    }
}
