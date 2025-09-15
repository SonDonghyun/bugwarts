package com.example.magicbug.domain.page.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundPageException extends ApiException {

    public NotFoundPageException(Long pageId) {
        super(HttpStatus.NOT_FOUND, "해당 페이지를 찾을 수 없습니다. (id=" + pageId + ")");
    }
}
