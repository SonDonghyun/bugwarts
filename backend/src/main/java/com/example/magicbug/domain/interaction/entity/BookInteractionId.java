package com.example.magicbug.domain.interaction.entity;

import jakarta.persistence.Embeddable;
import java.io.Serializable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class BookInteractionId implements Serializable {
    private Long bookId;
    private Long interactionId;
}
