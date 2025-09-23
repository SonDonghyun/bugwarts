package com.example.magicbug.domain.member.memberpage.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundMemberPageException extends ApiException {

    public NotFoundMemberPageException(Long memberId, Long pageId) {
        super(HttpStatus.NOT_FOUND, String.format("해당 유저의 페이지를 찾을 수 없습니다. memberId=%d, pageId=%d", memberId, pageId)
        );
    }
}
