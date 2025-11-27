package com.example.magicbug.global.security.jwt.controller;

import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.service.MemberService;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.jwt.service.JwtProvider;
import com.example.magicbug.global.security.jwt.service.RefreshWhiteListService;
import io.jsonwebtoken.*;
import jakarta.servlet.http.HttpServletResponse;
import java.util.HashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class JwtController {

    private final JwtProvider jwtProvider;
    private final JwtParser jwtParser;
    private final MemberService memberService;
    private final RefreshWhiteListService refreshWhiteListService;

    @Value("${jwt.refresh.expiration}")
    private Duration refreshExpiration;

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(
        @CookieValue(value = "refresh_token", required = false) String refreshToken,
        HttpServletResponse response
    ) {
        if (refreshToken == null) {
            return ApiResponse.failedOf(HttpStatus.UNAUTHORIZED, "리프레시 토큰이 없습니다.");
        }

        try {
            System.out.println("RT 검증 시작");
            // 리프레시 토큰 검증
            Jws<Claims> jws = jwtParser.parseSignedClaims(refreshToken);
            Claims payload = jws.getPayload();

            long memberId = Long.parseLong(payload.getSubject());
            String oldJti = payload.getId();
            String fid = (String) payload.get("fid");

            String allowed = refreshWhiteListService.currentJti(memberId, fid);

            log.info("[REFRESH] uid={}, fid={}, oldJti={}, allowed={}",
                memberId, fid,
                oldJti != null ? oldJti.substring(0,8) : null,
                allowed != null ? allowed.substring(0,8) : null);

            if(allowed == null || !allowed.equals(oldJti)) {
                return ApiResponse.failedOf(HttpStatus.UNAUTHORIZED, "허용되지 않은 리프레시 토큰입니다.");
            }
            if(refreshWhiteListService.isUsed(oldJti)) {
                return ApiResponse.failedOf(HttpStatus.UNAUTHORIZED, "재사용된 리프레시 토큰입니다.");
            }
            System.out.println("RT 검증 성공");

            Member member = memberService.getById(memberId);

            Map<String, Object> claims = new HashMap<>();
            claims.put("email", member.getEmail());
            claims.put("nickname", member.getNickname());
            claims.put("social", member.getSocial());

            // 새 액세스 토큰 발급
            String newAccess = jwtProvider.createAccessToken(memberId, claims);

            // 리프레시 토큰 재발급
            String newRefresh = jwtProvider.createRefreshToken(memberId, fid);

            // jti를 추출하여 화이트리스트 갱신
            Jws<Claims> newJws = jwtParser.parseSignedClaims(newRefresh);
            String newJti = newJws.getPayload().getId();

            boolean ok = refreshWhiteListService.rotate(
                memberId,
                fid,
                oldJti,
                newJti,
                jwtProvider.refreshTtl(),   // new TTL
                jwtProvider.refreshTtl()    // old TTL
            );
            if (!ok) {
                return ApiResponse.failedOf(HttpStatus.CONFLICT, "이미 회전되었거나 불일치합니다.");
            }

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
}
