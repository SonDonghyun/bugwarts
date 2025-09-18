package com.example.magicbug.domain.book.entity;

import com.example.magicbug.domain.common.IdentifiableEntity;
import com.example.magicbug.domain.page.entity.Page;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
public class Book extends IdentifiableEntity {

    @Column(nullable = false)
    @Comment("제목")
    private String title;

    @Column(nullable = false)
    @Comment("표지")
    private String cover;

    @Column(nullable = false)
    @Comment("전체 페이지 수")
    private int totalPage;

    @Column(nullable = false)
    @Comment("주인공 유형")
    private String protagonist;

    @Column(columnDefinition = "TEXT")
    @Comment("줄거리")
    private String plot;

    @OneToMany(mappedBy = "book", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Page> pages = new ArrayList<>();

}