package com.example.magicbug.domain.book.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class InvalidVolumeRangeException extends ApiException {

    public InvalidVolumeRangeException() {
        super(HttpStatus.BAD_REQUEST, "페이지 수 필터가 여러 개 선택됐습니다.");
    }
}
