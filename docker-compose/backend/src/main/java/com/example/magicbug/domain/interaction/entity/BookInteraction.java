package com.example.magicbug.domain.interaction.entity;

import com.example.magicbug.domain.common.IdentifiableEntity;
import com.example.magicbug.domain.aac.entity.Aac;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.page.entity.Page;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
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

    @Getter
    @Embeddable
    @NoArgsConstructor
    @AllArgsConstructor(access = AccessLevel.PROTECTED)
    @EqualsAndHashCode
    public static class BookInteractionId {
        @JoinColumn(name = "book_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
        private Book bookId;

        @JoinColumn(name = "interaction_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
        private Interaction interactionId;
    }
}
