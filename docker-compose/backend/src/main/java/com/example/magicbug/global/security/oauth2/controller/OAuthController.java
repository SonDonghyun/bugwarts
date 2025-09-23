package com.example.magicbug.global.security.oauth2.controller;

import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/dev")
@RequiredArgsConstructor
public class OAuthController {

//    private final MemberRepository memberRepository;
//
//    /** 현재 Bearer access 토큰의 sub(=멤버 PK)로 DB 조회 */
//    @GetMapping("/me")
//    public ResponseEntity<?> me(@AuthenticationPrincipal Jwt jwt) {
//        if (jwt == null) return ResponseEntity.status(401).body(Map.of("error","no access token"));
//        Long memberId = Long.valueOf(jwt.getSubject()); // JwtDecoder가 이미 서명/iss/aud 검증
//        Member m = memberRepository.findById(memberId).orElseThrow();
//
//        Map<String, Object> dto = new HashMap<>();
//        dto.put("jwt_sub", memberId);
//        dto.put("member", Map.of(
//            "id", m.getId(),
//            "email", m.getEmail(),
//            "nickname", m.getNickname(),
//            "social", m.getSocial().name()
//        ));
//        return ResponseEntity.ok(dto);
//    }
}