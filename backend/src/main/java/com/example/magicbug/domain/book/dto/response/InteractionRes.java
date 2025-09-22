package com.example.magicbug.domain.book.dto.response;

import com.example.magicbug.domain.interaction.entity.Interaction;

import java.io.Serializable;

public record InteractionRes(
    long id,
    String action
) implements Serializable {
    public static InteractionRes from(Interaction interaction) {
        return new InteractionRes(interaction.getId(), interaction.getAction());
    }
}
