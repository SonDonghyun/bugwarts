package com.example.magicbug.domain.book.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "jpage")
@Getter @Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("Jpage")
public class Jpage {

    @Id
    @Comment("Jpage 아이디")
    private Long id;

    @Column(nullable = false)
    @Comment("페이지 번호")
    private int pageNumber;

    @Column(nullable = false)
    @Comment("내용")
    private String content;

    // PostgreSQL JSONB 컬럼 - AAC 정보들
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    @Comment("AAC 정보들 (JSONB)")
    private List<AacInfo> aacs = new ArrayList<>();

    // 생성자
    public Jpage(Long id, int pageNumber, String content) {
        this.id = id;
        this.pageNumber = pageNumber;
        this.content = content;
        this.aacs = new ArrayList<>();
    }

    // AAC 정보 내장 클래스
    @Getter @Setter
    @NoArgsConstructor
    public static class AacInfo {
        private Long id;
        private String name;
        private String url;

        public AacInfo(Long id, String name, String url) {
            this.id = id;
            this.name = name;
            this.url = url;
        }

        // Aac 엔티티로부터 생성
        public static AacInfo from(Aac aac) {
            return new AacInfo(aac.getId(), aac.getName(), aac.getUrl());
        }
    }
}