package com.example.magicbug.domain.interaction.entity;

import com.example.magicbug.domain.page.entity.Page;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import java.io.Serializable;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("페이지-상호작용")
public class PageInteraction {

    @EmbeddedId
    private PageInteractionId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("pageId")
    @JoinColumn(name = "page_id", nullable = false)
    private Page page;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("interactionId")
    @JoinColumn(name = "interaction_id", nullable = false)
    private Interaction interaction;

    public PageInteraction(Page page, Interaction interaction) {
        this.id = new PageInteractionId(page.getId(), interaction.getId());
        this.page = page;
        this.interaction = interaction;
    }

    @Getter
    @Embeddable
    @NoArgsConstructor
    @AllArgsConstructor
    @EqualsAndHashCode
    public static class PageInteractionId implements Serializable {
        private Long pageId;
        private Long interactionId;
    }
}
