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
@Comment("페이지")
public class Page {

    @Id
    @Comment("페이지 아이디")
    private long id;

    @Column(nullable = false)
    @Comment("페이지 번호")
    private int pageNumber;

    @Column(nullable = false)
    @Comment("내용")
    private String content;
}
