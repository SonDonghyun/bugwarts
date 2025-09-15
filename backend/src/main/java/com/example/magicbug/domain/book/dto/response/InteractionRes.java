package com.example.magicbug.domain.book.dto.response;

import com.example.magicbug.domain.interaction.entity.Interaction;

public record InteractionRes(
    Long id,
    String action
) {
    public static InteractionRes from(Interaction interaction) {
        return new InteractionRes(interaction.getId(), interaction.getAction());
    }
}
