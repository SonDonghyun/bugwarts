package com.example.magicbug.domain.book.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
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

    @ManyToMany(mappedBy = "aacs", fetch = FetchType.LAZY)
    @JsonBackReference
    private Set<Page> pages = new HashSet<>();

}
