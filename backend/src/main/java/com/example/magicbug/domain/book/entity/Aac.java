package com.example.magicbug.domain.book.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "aac")
@Comment("AAC")
public class Aac {

    @Id
    @Comment("AAC 아이디")
    private long id;

    @Column(nullable = false)
    @Comment("AAC 내용")
    private String name;

    @Column(nullable = false)
    @Comment("AAC URL")
    private String url;
}
