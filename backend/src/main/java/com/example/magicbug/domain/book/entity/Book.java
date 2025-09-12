package com.example.magicbug.domain.book.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
@Comment("책")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("도서 아이디")
    private long id;

    @Column(nullable = false)
    @Comment("제목")
    private String title;

    @Column(nullable = false)
    @Comment("표지")
    private String url;

    @Column(nullable = false)
    @Comment("전체 페이지 수")
    private long totalPage;

    @Column(nullable = false)
    @Comment("주인공 유형")
    private String protagonist;

    @Column(columnDefinition = "TEXT")
    @Comment("줄거리")
    private String plot;

    @OneToMany(mappedBy = "book", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Page> pages = new ArrayList<>();

    private Book(String title, String url, int totalPage, String protagonist, String plot) {
        this.title = title;
        this.url = url;
        this.totalPage = totalPage;
        this.protagonist = protagonist;
        this.plot = plot;
    }

    public static Book of(String title, String url, int totalPage, String protagonist, String plot) {
        return new Book(title, url, totalPage, protagonist, plot);
    }
}
