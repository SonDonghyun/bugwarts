package com.example.magicbug.domain.member.memberaac.entity;

import com.example.magicbug.domain.aac.entity.Aac;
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
import java.io.Serializable;
import lombok.AccessLevel;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("사용자-AAC")
public class MemberAac {

    @EmbeddedId
    private MemberAacId id;

    @Getter
    @Embeddable
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @EqualsAndHashCode
    public static class MemberAacId implements Serializable {
        @JoinColumn(name = "member_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY)
        private Member memberId;

        @JoinColumn(name = "aac_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY)
        private Aac aacId;

        private MemberAacId(Member memberId, Aac aacId) {
            this.memberId = memberId;
            this.aacId = aacId;
        }

        public static MemberAacId of(Member member, Aac aac) {
            return new MemberAacId(member, aac);
        }
    }

    @MapsId("memberId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @MapsId("aacId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aac_id", nullable = false)
    private Aac aac;

    @Column(nullable = false)
    @Comment("AAC 클릭 횟수")
    private Integer clickCount;

    private MemberAac(Member member, Aac aac) {
        this.id = MemberAacId.of(member, aac);
        this.member = member;
        this.aac = aac;
        this.clickCount = 0;
    }

    public static MemberAac of(Member member, Aac aac) {
        return new MemberAac(member, aac);
    }

    public void  incrementClickCount() {
        this.clickCount += 1;
    }
}
