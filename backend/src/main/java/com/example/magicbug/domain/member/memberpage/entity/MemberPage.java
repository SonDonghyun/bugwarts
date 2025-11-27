package com.example.magicbug.domain.member.memberpage.entity;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook.MemberBookId;
import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.member.entity.Member;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AccessLevel;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("사용자-페이지")
public class MemberPage{

    @EmbeddedId
    private MemberPageId id;

    @Getter
    @Embeddable
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @EqualsAndHashCode
    public static class MemberPageId {
        @JoinColumn(name = "member_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
        private Member memberId;

        @JoinColumn(name = "page_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
        private Page pageId;

        private MemberPageId(Member memberId, Page pageId) {
            this.memberId = memberId;
            this.pageId = pageId;
        }

        public static MemberPageId of(Member member, Page page){
            return new MemberPageId(member, page);
        }
    }

    @MapsId("memberId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @MapsId("pageId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "page_id", nullable = false)
    private Page page;

    @Column(nullable = false, columnDefinition = "TEXT")
    @Comment("녹음 파일 URL")
    private String url;

    private MemberPage(Member member, Page page, String url) {
        this.id = MemberPageId.of(member, page);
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