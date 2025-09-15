package com.example.magicbug.domain.page.entity;

import com.example.magicbug.domain.book.entity.Book;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
public class Page {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("페이지 아이디")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    @Comment("도서 아이디")
    private Book book;

    @Column(nullable = false)
    @Comment("페이지 번호")
    private int pageNumber;

    @Column(nullable = false, columnDefinition = "TEXT")
    @Comment("내용")
    private String content;

    @Column(columnDefinition = "TEXT")
    @Comment("발화 문장")
    private String readingSentence;

    @Comment("페이지 이미지")
    private String url;

    @OneToMany(mappedBy = "page", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PageAac> pageAacs = new ArrayList<>();

    private Page(Book book, int pageNumber, String content, String readingSentence, String url) {
        this.book = book;
        this.pageNumber = pageNumber;
        this.content = content;
        this.readingSentence = readingSentence;
        this.url = url;
    }

    public static Page of(Book book, int pageNumber, String content, String readingSentence, String url) {
        return new Page(book, pageNumber, content, readingSentence, url);
    }
}
