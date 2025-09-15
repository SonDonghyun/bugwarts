package com.example.magicbug.domain.interaction.entity;

import com.example.magicbug.domain.book.entity.Book;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("책-상호작용")
public class BookInteraction {

    @EmbeddedId
    private BookInteractionId id;

    @ManyToOne
    @MapsId("bookId")
    private Book book;

    @ManyToOne @MapsId("interactionId")
    private Interaction interaction;
}
