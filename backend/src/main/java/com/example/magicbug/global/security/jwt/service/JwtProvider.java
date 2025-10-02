package com.example.magicbug.global.security.jwt.service;

import io.jsonwebtoken.Jwts;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.util.UUID;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Getter
@Component
@RequiredArgsConstructor
public class JwtProvider {

    @Value("${jwt.auth.iss}")
    private String issuer;

    @Value("${jwt.access.secret}")
    private String accessKey;

    @Value("${jwt.access.expiration}")
    private Duration accessExpiration;      // Duration : 시간(m, d) 지원

    @Value("${jwt.refresh.secret}")
    private String refreshKey;

    @Value("${jwt.refresh.expiration}")
    private Duration refreshExpiration;

    @Value("${jwt.access.aud}")
    private String accessAudience;

    @Value("${jwt.refresh.aud}")
    private String refreshAudience;

    public String createAccessToken(
        Long memberId,
        Map<String, Object> claims
    ) {
        Instant now = Instant.now();        // Instant : UTC 기준의 절대 시각
        Instant exp = now.plus(accessExpiration);
        SecretKey key = hs256Key(accessKey);
        String jti = UUID.randomUUID().toString();

        System.out.println(claims);

        return Jwts.builder()
            .issuer(issuer)                             // iss
            .subject(String.valueOf(memberId))          // sub
            .audience().add(accessAudience).and()       // aud
            .issuedAt(Date.from(now))                   // iat
            .expiration(Date.from(exp))                 // exp
            .id(jti)                                    // jti
            .claims(claims)                             // claims
            .signWith(key, Jwts.SIG.HS256)              // 서명
            .compact();                                 // JWT 생성
    }

    public String createRefreshToken(
        Long memberId,
        String fid
    ) {
        Instant now = Instant.now();
        Instant exp = now.plus(refreshExpiration);
        SecretKey key = hs256Key(refreshKey);
        String jti = UUID.randomUUID().toString();

        return Jwts.builder()
            .issuer(issuer)
            .subject(String.valueOf(memberId))
            .audience().add(refreshAudience).and()
            .issuedAt(Date.from(now))
            .expiration(Date.from(exp))
            .id(jti)
            .claim("fid", fid)
            .signWith(key, Jwts.SIG.HS256)
            .compact();
    }

    // Base64URL 우선 → 실패 시 표준 Base64, HS256 키 객체 생성
    private static SecretKey hs256Key(String base64OrUrl) {
        byte[] raw;
        String v = base64OrUrl.trim();

        try {
            raw = Base64.getUrlDecoder().decode(v);
        }
        catch (IllegalArgumentException e) {
            raw = Base64.getDecoder().decode(v);
        }

        if (raw.length < 32)
            throw new IllegalArgumentException("키 길이가 부족합니다.");

        return new SecretKeySpec(raw, "HmacSHA256");
    }

    public String issueDeviceId() {
        return UUID.randomUUID().toString();
    }

    public Duration refreshTtl() {
        return refreshExpiration;
    }
}
