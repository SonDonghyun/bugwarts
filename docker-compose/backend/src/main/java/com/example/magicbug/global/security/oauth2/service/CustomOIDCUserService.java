package com.example.magicbug.global.security.oauth2.service;

import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.entity.Social;
import com.example.magicbug.domain.member.service.MemberService;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomOIDCUserService implements OAuth2UserService<OidcUserRequest, OidcUser> {

    // 스프링 기본 OIDC : ID 토큰 검증 및 UserInfo 엔드포인트까지 호출 실행
    private final OidcUserService delegate = new OidcUserService();
    private final MemberService memberService;

    @Override
    public OidcUser loadUser(OidcUserRequest req) throws OAuth2AuthenticationException {
        // "google" or "kakao"
        Social provider = Social.valueOf(
            req.getClientRegistration().getRegistrationId().toUpperCase()
        );

        // ID Token 검증 및 UserInfo 클레임 병합
        OidcUser oidc = delegate.loadUser(req);
        Map<String, Object> claims = new HashMap<>(oidc.getClaims());
        OidcUserInfo ui = oidc.getUserInfo();
        if (ui != null) claims.putAll(ui.getClaims());

        // 유저 식별자 : OIDC는 sub가 유니크
        String providerSub = oidc.getSubject();

        // 카카오도 구글처럼 OIDC 적용해서 바로 받아올 수 있음
        String email = (String) claims.get("email");
        String nickname = provider == Social.KAKAO ? (String) claims.get("nickname") : (String) claims.get("name");

        // 이메일 없으면 예외 던짐
        if (email == null) {
            throw new OAuth2AuthenticationException(new OAuth2Error("email_required"), "email required");
        }

        Member member = memberService.upsertOAuthUser(provider, providerSub, email, nickname);

        // 최소 권한만 부여해서 반환
        return new DefaultOidcUser(
            List.of(new SimpleGrantedAuthority("ROLE_USER")),
            oidc.getIdToken(), oidc.getUserInfo(), "sub"
        );
    }
}
