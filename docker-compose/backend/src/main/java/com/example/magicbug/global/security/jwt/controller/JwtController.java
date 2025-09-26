package com.example.magicbug.global.security.jwt.controller;

import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.service.MemberService;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.jwt.service.JwtProvider;
import io.jsonwebtoken.*;
import java.util.HashMap;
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
    private final MemberService memberService;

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
            String memberId = jws.getPayload().getSubject();

            Member member = memberService.getById(Long.parseLong(memberId));

            Map<String, Object> claims = new HashMap<>();
            claims.put("email", member.getEmail());
            claims.put("nickname", member.getNickname());
            claims.put("social", member.getSocial());

            // 새 액세스 토큰 발급
            String newAccess = jwtProvider.createAccessToken(memberId, claims);

            // 리프레시 회전 : 재발급 및 화이트리스트 갱신 TODO: 화이트리스트 적용
            String newRefresh = jwtProvider.createRefreshToken(memberId);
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

    // TODO: 테스트용 -> 제거
    @PostMapping("test-jwt/{memberId}")
    public ResponseEntity<?> test(
        @PathVariable String memberId
    ) {
        String newRefresh = jwtProvider.createRefreshToken(memberId);
        ResponseCookie refreshCookie = ResponseCookie.from("refresh_token", newRefresh)
            .httpOnly(true)
            .secure(true)
            .sameSite("None")
            .path("/")
            .maxAge(refreshExpiration)
            .build();

        // 새 액세스 토큰 발급
        String newAccess = jwtProvider.createAccessToken(memberId, null);

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
            .body(Map.of("access", newAccess));
    }
}
