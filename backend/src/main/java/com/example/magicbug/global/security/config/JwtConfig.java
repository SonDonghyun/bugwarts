package com.example.magicbug.global.security.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import javax.crypto.spec.SecretKeySpec;
import javax.crypto.SecretKey;
import java.util.*;


@Configuration
public class JwtConfig {

    @Bean
    JwtDecoder jwtDecoder(
            @Value("${jwt.access.secret}") String accessSecretBase64OrUrl,
            @Value("${jwt.auth.iss}") String issuer,
            @Value("${jwt.access.aud}") String audience
    ) {
        SecretKey key = hs256Key(accessSecretBase64OrUrl);

        NimbusJwtDecoder decoder = NimbusJwtDecoder
                .withSecretKey(key)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();

        // 기본 검증(exp/nbf 등) + iss 검증
        OAuth2TokenValidator<Jwt> withIssuer = JwtValidators.createDefaultWithIssuer(issuer);

        // aud 검증 (단일 문자열/배열 모두 지원)
        OAuth2TokenValidator<Jwt> withAudience = token -> {
            Object aud = token.getClaims().get("aud");
            boolean ok = (aud instanceof String && Objects.equals(aud, audience))
                    || (aud instanceof Collection && ((Collection<?>) aud).contains(audience));
            return ok
                    ? OAuth2TokenValidatorResult.success()
                    : OAuth2TokenValidatorResult.failure(
                    new OAuth2Error("invalid_token", "invalid audience", null));
        };

        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(withIssuer, withAudience));
        return decoder;
    }

    private static SecretKey hs256Key(String base64OrUrl) {
        byte[] raw;
        String v = base64OrUrl.trim();
        try { raw = java.util.Base64.getUrlDecoder().decode(v); }
        catch (IllegalArgumentException e) { raw = java.util.Base64.getDecoder().decode(v); }
        if (raw.length < 32) throw new IllegalArgumentException("HS256 secret must be >= 32 bytes");
        return new SecretKeySpec(raw, "HmacSHA256");
    }
}
