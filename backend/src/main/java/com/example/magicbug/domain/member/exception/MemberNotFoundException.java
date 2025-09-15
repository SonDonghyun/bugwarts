package com.example.magicbug.domain.member.exception;

import com.example.magicbug.global.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class MemberNotFoundException extends ApiException {

    private static final String MESSAGE = "회원 정보를 찾을 수 없습니다.";

    public MemberNotFoundException() {
        super(HttpStatus.NOT_FOUND, MESSAGE);
    }
}
