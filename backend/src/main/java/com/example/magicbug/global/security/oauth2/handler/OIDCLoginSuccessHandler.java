package com.example.magicbug.global.security.oauth2.handler;

import com.example.magicbug.domain.member.repository.MemberRepository;
import com.example.magicbug.global.security.jwt.service.JwtProvider;
import com.example.magicbug.global.security.jwt.service.RefreshWhiteListService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.JwtParser;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class OIDCLoginSuccessHandler implements AuthenticationSuccessHandler {

    private final JwtProvider jwtProvider;
    private final JwtParser jwtParser;
    private final MemberRepository memberRepository;
    private final RefreshWhiteListService refreshWhiteListService;

    @Value("${jwt.refresh.expiration}")
    private Duration refreshExpiration;

    // 프런트로 최종 이동할 URL
    @Value("${app.frontend.redirect-success:http://localhost:5500/oauth/success.html}")
    private String frontendRedirectUri;

    @Override
    public void onAuthenticationSuccess(
        HttpServletRequest request,
        HttpServletResponse response,
        Authentication authentication
    ) throws IOException, ServletException {

        OidcUser principal = (OidcUser) authentication.getPrincipal();
        String email = principal.getAttribute("email");
        Long memberId = memberRepository.getByEmail(email).getId();

        String fid = jwtProvider.issueDeviceId();    // 기기 식별자
        String refresh = jwtProvider.createRefreshToken(memberId, fid);

        // RT에서 jti를 추출해 화이트리스트에 등록
        Jws<Claims> jws = jwtParser.parseSignedClaims(refresh);
        String refreshJti = jws.getPayload().getId();
        refreshWhiteListService.allow(memberId, fid, refreshJti, jwtProvider.refreshTtl());

        log.info("[LOGIN] uid={}, fid={}, savedJti={}",
            memberId, fid, refreshJti.substring(0,8));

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
