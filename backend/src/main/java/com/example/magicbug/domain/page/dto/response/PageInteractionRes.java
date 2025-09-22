package com.example.magicbug.domain.page.dto.response;

import com.example.magicbug.domain.interaction.entity.Interaction;

import java.io.Serializable;

public record PageInteractionRes(
    String interactionId,
    String action
) implements Serializable {
    public static PageInteractionRes from(Interaction interaction) {
        return new PageInteractionRes(
            String.valueOf(interaction.getId()),
            interaction.getAction()
        );
    }
}
