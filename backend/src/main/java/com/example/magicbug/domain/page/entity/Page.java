package com.example.magicbug.domain.page.entity;

import com.example.magicbug.domain.common.IdentifiableEntity;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.interaction.entity.PageInteraction;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("페이지")
public class Page extends IdentifiableEntity {

    @Column(nullable = false)
    @Comment("페이지 번호")
    private int pageNumber;

    @Column(nullable = false, columnDefinition = "TEXT")
    @Comment("내용")
    private String content;

    @Column(columnDefinition = "TEXT")
    @Comment("발화 문장")
    private String readingSentence;

    @Column(columnDefinition = "TEXT", nullable = true)
    @Comment("페이지 이미지")
    private String url;

    @Column(columnDefinition = "TEXT", nullable = true)
    @Comment("스토리 맵")
    private String storyMap;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @OneToMany(mappedBy = "page", orphanRemoval = true)
    private List<PageInteraction> pageInteractions = new ArrayList<>();


    private Page(int pageNumber, String content, String readingSentence, String url, String storyMap) {
        this.pageNumber = pageNumber;
        this.content = content;
        this.readingSentence = readingSentence;
        this.url = url;
        this.storyMap = storyMap;
    }

    public static Page of(int pageNumber, String content, String readingSentence, String url, String storyMap) {
        return new Page(pageNumber, content, readingSentence, url, storyMap);
    }
}
