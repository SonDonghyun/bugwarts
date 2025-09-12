package com.example.magicbug.domain.userpage.dto.response;

public record UserPageRes(
    Long userId,
    Long pageId,
    String url
) {
    public static UserPageRes fromEntity(com.example.magicbug.domain.userpage.entity.UserPage userPage) {
        return new UserPageRes(
            userPage.getUser().getId(),
            userPage.getPage().getId(),
            userPage.getUrl()
        );
    }
}

