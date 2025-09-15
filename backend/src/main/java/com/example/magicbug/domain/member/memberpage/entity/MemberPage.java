package com.example.magicbug.domain.member.memberpage.entity;

import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("사용자별 페이지 녹음")
public class MemberPage {

    @EmbeddedId
    private MemberPageId id;

    @MapsId("memberId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @MapsId("pageId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "page_id", nullable = false)
    private Page page;

    @Column(nullable = false, length = 100)
    @Comment("녹음 파일 URL")
    private String url;

    private MemberPage(Member member, Page page, String url) {
        this.id = new MemberPageId(member.getId(), page.getId());
        this.member = member;
        this.page = page;
        this.url = url;
    }

    public static MemberPage of(Member member, Page page, String url) {
        return new MemberPage(member, page, url);
    }

    public void updateUrl(String url) {
        this.url = url;
    }
}