package com.example.magicbug.domain.member.memberpage.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class MemberPageId implements Serializable {

    @Column(name = "member_id")
    private Long memberId;

    @Column(name = "page_id")
    private Long pageId;
}

