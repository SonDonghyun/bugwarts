package com.example.magicbug.domain.page.entity;

import com.example.magicbug.domain.aac.entity.Aac;
import jakarta.persistence.*;
import java.io.Serializable;
import lombok.*;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("페이지 - AAC")
public class PageAac {

    @EmbeddedId
    private PageAacId id;

    @Getter
    @Embeddable
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor(access = AccessLevel.PROTECTED)
    @EqualsAndHashCode
    public static class PageAacId implements Serializable {

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "page_id", nullable = false)
        private Page pageId;

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "aac_id", nullable = false)
        private Aac aacId;
    }

    private PageAac(Page page, Aac aac) {
        this.id = new PageAacId(page, aac);
    }

    public static PageAac of(Page page, Aac aac) {
        return new PageAac(page, aac);
    }
}
