package com.example.magicbug.domain.user.entity;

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
@Comment("회원")
public class UserEntity {

    @Id
    @Comment("회원 아이디")
    private long id;

    @Column(nullable = false)
    @Comment("이메일")
    private String email;

    @Column(nullable = false)
    @Comment("닉네임")
    private String nickname;

    @Column(nullable = false)
    @Comment("소셜 로그인 타입")
    private String social;
}
