package com.example.magicbug.domain.member.service;

import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.entity.Social;
import com.example.magicbug.domain.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;

    /**
     * OIDC/OAuth2로 받은 사용자 정보를 우리 DB에 upsert.
     * 현재 스키마는 email 기준으로 식별하므로 providerSub는 보관하지 않음(확장 여지).
     */
    @Transactional
    public Member upsertOAuthUser(Social social, String providerSub, String email, String nickname) {
        if (!StringUtils.hasText(email)) {
            throw new IllegalArgumentException("소셜 로그인 응답에 이메일이 없습니다.");
        }

        return memberRepository.findByEmail(email)
            .map(existing -> {
                // 값이 있고 기존과 다를 때만 닉네임 변경
                if (StringUtils.hasText(nickname) && !nickname.equals(existing.getNickname())) {
                    existing.changeNickname(nickname);
                }
                // 소셜 정보: 기존에 비어 있으면 채워줌
                if (existing.getSocial() == null) {
                    existing.changeSocial(social);
                }
                // JPA 더티체킹으로 flush 시 반영
                return existing;
            })
            .orElseGet(() -> memberRepository.save(Member.of(email, nickname, social)));
    }

    @Transactional(readOnly = true)
    public Member getById(long id) {
        return memberRepository.getById(id);
    }
}
