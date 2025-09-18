package com.example.magicbug.domain.member.memberaac.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundMemberAacException extends ApiException {

    public NotFoundMemberAacException(Long memberId, Long aacId) {
        super(HttpStatus.NOT_FOUND, "유저(" + memberId + ") 혹은 AAC(" + aacId + ")가 존재하지 않습니다.");
    }
}
