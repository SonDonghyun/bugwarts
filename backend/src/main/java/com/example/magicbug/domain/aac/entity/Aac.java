package com.example.magicbug.domain.aac.entity;

import com.example.magicbug.domain.page.entity.PageAac;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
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
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("AAC 아이디")
    private long id;

    @Column(nullable = false)
    @Comment("AAC 내용")
    private String name;

    @Column(nullable = false)
    @Comment("AAC URL")
    private String url;

    @OneToMany(mappedBy = "aac", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PageAac> pageAacs = new ArrayList<>();
}
