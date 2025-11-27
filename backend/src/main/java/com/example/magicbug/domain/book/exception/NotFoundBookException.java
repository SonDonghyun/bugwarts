package com.example.magicbug.domain.book.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundBookException extends ApiException {

    public NotFoundBookException(Long bookId) {
        super(HttpStatus.NOT_FOUND, "책을 찾을 수 없습니다.: " + bookId);
    }
}
