package com.example.magicbug.domain.aac.entity;

import com.example.magicbug.domain.common.IdentifiableEntity;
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
public class Aac extends IdentifiableEntity {

    @Column(nullable = false)
    @Comment("AAC 내용")
    private String name;

    @Column(columnDefinition = "TEXT", nullable = false)
    @Comment("AAC URL")
    private String url;

    @Column(columnDefinition = "TEXT", nullable = true)
    @Comment("로띠")
    private String lottie;

    private Aac(String name, String url, String lottie) {
        this.name = name;
        this.url = url;
        this.lottie = lottie;
    }

    public static Aac of(String name, String url, String lottie) {
        return new Aac(name, url, lottie);

    }
}
