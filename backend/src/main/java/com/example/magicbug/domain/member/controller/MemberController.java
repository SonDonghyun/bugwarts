package com.example.magicbug.domain.member.controller;

import com.example.magicbug.global.security.jwt.service.RefreshWhiteListService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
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
    private final JwtParser jwtParser;
    private final RefreshWhiteListService refreshWhiteListService;

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        @CookieValue(value = "refresh_token", required = false) String refreshToken,
        HttpServletRequest request
    ) {

        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();

        if (refreshToken != null && !refreshToken.isBlank()) {
            try {
                Jws<Claims> jws = jwtParser.parseSignedClaims(refreshToken);
                long memberId = Long.parseLong(jws.getPayload().getSubject());
                String fid     = (String) jws.getPayload().get("fid");
                if (fid != null && !fid.isBlank()) {
                    refreshWhiteListService.revoke(memberId, fid); // rt:{memberId}:{fid} 삭제
                }
            } catch (JwtException ignore) {
                // 쿠키가 손상 or 만료되어도 쿠키 삭제는 계속 진행하도록 try-catch 처리
            }
        }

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
