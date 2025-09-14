package com.example.magicbug.global.security.jwt.controller;

import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.jwt.service.JwtProvider;
import io.jsonwebtoken.*;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class JwtController {

    private final JwtProvider jwtProvider;
    private final JwtParser refreshJwtParser;

    @Value("${jwt.refresh.expiration}")
    private Duration refreshExpiration;

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(value = "refresh_token", required = false) String refreshToken) {
        if (refreshToken == null) {
            return ApiResponse.failedOf(HttpStatus.UNAUTHORIZED, "리프레시 토큰이 없습니다.");
        }
        try {
            // 리프레시 토큰 검증
            Jws<Claims> jws = refreshJwtParser.parseSignedClaims(refreshToken);
            String userId = jws.getPayload().getSubject();

            // 새 액세스 토큰 발급
            String newAccess = jwtProvider.createAccessToken(userId);

            // 리프레시 회전 : 재발급 및 화이트리스트 갱신
            String newRefresh = jwtProvider.createRefreshToken(userId);
            ResponseCookie refreshCookie = ResponseCookie.from("refresh_token", newRefresh)
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
//                    .secure(false)        // 로컬 테스트용
//                    .sameSite("Lax")
                    .path("/")
                    .maxAge(refreshExpiration)
                    .build();

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                    .body(Map.of("access", newAccess));

        } catch (ExpiredJwtException e) {
            return ApiResponse.failedOf(HttpStatus.UNAUTHORIZED, "리프레시 토큰이 만료됐습니다.");
        } catch (JwtException e) {      // 서명/iss/aud 불일치 등
            return ApiResponse.failedOf(HttpStatus.UNAUTHORIZED, "올바르지 않은 리프레시 토큰입니다.");
        }
    }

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
//                .secure(false)        // 로컬 테스트용
//                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();

        ResponseCookie clearJsession = ResponseCookie.from("JSESSIONID", "")
                .httpOnly(true)
                .secure(true)
//                .secure(false)        // 로컬 테스트용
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
