package com.example.magicbug.domain.interaction.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class NotFoundBookInteractionException extends ApiException {

    public NotFoundBookInteractionException(Long bookId) {
        super(HttpStatus.NOT_FOUND, "해당 책(" + bookId + ")의 인터랙션이 존재하지 않습니다.");
    }
}
