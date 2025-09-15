package com.example.magicbug.domain.member.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("회원")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("회원 아이디")
    private Long id;

    @Column(nullable = false, unique = true)
    @Comment("이메일")
    private String email;

    @Column(nullable = false)
    @Comment("닉네임")
    private String nickname;

    @Column(nullable = false)
    @Comment("소셜 로그인 타입")
    @Enumerated(EnumType.STRING)
    private Social social;

    private Member(String email, String nickname, Social social) {
        this.email = email;
        this.nickname = nickname;
        this.social = social;
    }

    public static Member of(String email, String nickname, Social social) {
        return new Member(email, nickname, social);
    }

    public void changeNickname(String nickname) { this.nickname = nickname; }
    public void changeSocial(Social social) { this.social = social; }
}
