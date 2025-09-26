package com.example.magicbug.domain.member.controller;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/member")
@RequiredArgsConstructor
public class MemberController {
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        @CookieValue(value = "refresh_token", required = false) String refreshToken,
        HttpServletRequest request
    ) {

        var session = request.getSession(false);
        if (session != null) session.invalidate();

        // 쿠키 제거
        ResponseCookie clearRefresh = ResponseCookie.from("refresh_token", "")
            .httpOnly(true)
            .secure(true)
            .sameSite("None")
//            .secure(false)        // 로컬 테스트용
//            .sameSite("Lax")
            .path("/")
            .maxAge(0)
            .build();

        ResponseCookie clearJsession = ResponseCookie.from("JSESSIONID", "")
            .httpOnly(true)
            .secure(true)
//            .secure(false)        // 로컬 테스트용
            .sameSite("Lax")
            .path("/")
            .maxAge(0)
            .build();

        return ResponseEntity.noContent()
            .headers(h -> {
                h.add(HttpHeaders.SET_COOKIE, clearRefresh.toString());
                h.add(HttpHeaders.SET_COOKIE, clearJsession.toString());
            })
            .build();
    }
}
