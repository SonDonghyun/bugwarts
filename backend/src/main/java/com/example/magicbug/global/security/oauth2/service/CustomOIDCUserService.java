package com.example.magicbug.global.security.oauth2.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomOIDCUserService implements OAuth2UserService<OidcUserRequest, OidcUser> {

    // 스프링 기본 OIDC : ID 토큰 검증 및 UserInfo 엔드포인트까지 호출 실행
    private final OidcUserService delegate = new OidcUserService();

    @Override
    public OidcUser loadUser(OidcUserRequest req) throws OAuth2AuthenticationException {
        // "google" or "kakao"
        String provider = req.getClientRegistration().getRegistrationId();

        // ID Token 검증 및 UserInfo 클레임 병합
        OidcUser oidc = delegate.loadUser(req);
        Map<String,Object> claims = new HashMap<>(oidc.getClaims());
        OidcUserInfo ui = oidc.getUserInfo();
        if (ui != null) claims.putAll(ui.getClaims());

        // 카카오는 kakao_account.email에서 가져오고 구글은 바로 추출함
        String email = "kakao".equals(provider)
            ? Optional.ofNullable((Map<String,Object>) claims.get("kakao_account"))
            .map(m -> (String) m.get("email")).orElse(null)
            : (String) claims.get("email");

        // 이메일 없으면 예외 던짐
        if (email == null) {
            throw new OAuth2AuthenticationException(new OAuth2Error("email_required"), "email required");
        }

        // 최소 권한만 부여해서 반환
        return new DefaultOidcUser(
            List.of(new SimpleGrantedAuthority("ROLE_USER")),
            oidc.getIdToken(), oidc.getUserInfo(), "sub"
        );
    }
}
