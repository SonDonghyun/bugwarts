package com.example.magicbug.domain.page.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundPageAacException extends ApiException {

    public NotFoundPageAacException(Long pageId) {
        super(HttpStatus.NOT_FOUND, "해당 페이지(" + pageId + ")에 연결된 AAC가 없습니다.");
    }
}
