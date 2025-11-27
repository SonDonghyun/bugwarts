package com.example.magicbug.domain.interaction.entity;

import com.example.magicbug.domain.common.IdentifiableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("상호작용")
public class Interaction extends IdentifiableEntity {

    @Comment("동작")
    @Column(nullable = false)
    private String action;
}