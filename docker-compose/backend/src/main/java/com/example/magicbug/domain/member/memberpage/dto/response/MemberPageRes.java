package com.example.magicbug.domain.member.memberpage.dto.response;

import com.example.magicbug.domain.member.memberpage.entity.MemberPage;

public record MemberPageRes(
    Long memberId,
    Long pageId,
    String url
) {
    public static MemberPageRes fromEntity(MemberPage memberPage) {
        return new MemberPageRes(
            memberPage.getMember().getId(),
            memberPage.getPage().getId(),
            memberPage.getUrl()
        );
    }
}

