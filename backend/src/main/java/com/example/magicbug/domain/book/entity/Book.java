package com.example.magicbug.domain.book.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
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
    private String Protagonist;
}
