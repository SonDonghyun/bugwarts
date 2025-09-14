package com.example.magicbug.global.security.oauth2.handler;

import com.example.magicbug.global.security.jwt.service.JwtProvider;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

@Component
@RequiredArgsConstructor
public class OIDCLoginSuccessHandler implements AuthenticationSuccessHandler {

    private final JwtProvider jwtProvider;

    @Value("${jwt.refresh.expiration}")
    private Duration refreshExpiration;

    // 프런트로 최종 이동할 URL // TODO : 경로 설정
    @Value("${app.frontend.redirect-uri:http://localhost:5500/oauth/success.html}")
    private String frontendRedirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
        Authentication authentication) throws IOException, ServletException {

        OidcUser principal = (OidcUser) authentication.getPrincipal();
        String userId = Optional.ofNullable(principal.getAttribute("email"))
            .orElse(principal.getSubject())
            .toString();

        String access  = jwtProvider.createAccessToken(userId);
        String refresh = jwtProvider.createRefreshToken(userId);

        ResponseCookie refreshCookie = ResponseCookie.from("refresh_token", refresh)
            .httpOnly(true)         // 프론트에서 쿠키 설정 불가
            .secure(true)           // HTTPS로만 전송
            .sameSite("None")       // CORS 요청에도 쿠키 허용
//            .secure(false)           // 로컬 테스트 전용
//            .sameSite("Lax")
            .path("/")              // 쿠키 전송할 URL 경로 범위
            .maxAge(Duration.ofSeconds(refreshExpiration.getSeconds()))
            .build();

        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        // 성공 페이지 결정: 요청 파라미터 우선
        String front = Optional.ofNullable(request.getParameter("front_redirect"))
                .orElse(Optional.ofNullable(request.getParameter("redirect_uri"))
                        .orElse(frontendRedirectUri));

        response.sendRedirect(front);
    }
}
