package com.example.magicbug.domain.book.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

import java.util.HashSet;
import java.util.Set;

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

    @ManyToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinTable(
            name = "aacs",                    // 중간 테이블명
            joinColumns = @JoinColumn(name = "page_id"),        // 현재 엔티티의 외래키
            inverseJoinColumns = @JoinColumn(name = "aac_id")   // 상대방 엔티티의 외래키
    )
    @JsonManagedReference
    private Set<Aac> aacs = new HashSet<Aac>();
}
