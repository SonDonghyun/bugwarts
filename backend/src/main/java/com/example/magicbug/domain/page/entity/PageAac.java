package com.example.magicbug.domain.page.entity;

import com.example.magicbug.domain.aac.entity.Aac;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("페이지 - AAC")
public class PageAac {

    @EmbeddedId
    private PageAacId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("pageId")
    @JoinColumn(name = "page_id")
    private Page page;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("aacId")
    @JoinColumn(name = "aac_id")
    private Aac aac;

    public PageAac(Page page, Aac aac) {
        this.id = new PageAacId(page.getId(), aac.getId());
        this.page = page;
        this.aac = aac;
    }
}

