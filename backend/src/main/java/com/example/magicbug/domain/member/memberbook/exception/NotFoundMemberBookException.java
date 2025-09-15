package com.example.magicbug.domain.member.memberbook.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundMemberBookException extends ApiException {
    public NotFoundMemberBookException(Long memberId, Long bookId) {
        super(HttpStatus.NOT_FOUND, "해당 유저(" + memberId + ")의 책(" + bookId + ") 독서 기록을 찾을 수 없습니다.");
    }
}
