package com.example.magicbug.domain.member.memberaac.controller;

import com.example.magicbug.domain.member.memberaac.exception.NotFoundMemberAacException;
import com.example.magicbug.domain.member.memberaac.service.MemberAacService;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.oauth2.dto.CustomUserDetail;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/member")
public class MemberAacController {

    private final MemberAacService memberAacService;

    @PatchMapping("/aacs/{aacId}/increase")
    public ResponseEntity<ApiResponse<Object>> increaseOne(
        @PathVariable Long aacId,
        @AuthenticationPrincipal CustomUserDetail user
    ) {
        Long memberId = user.id();
        try {
            memberAacService.increaseOne(memberId, aacId);
            return ApiResponse.ok(aacId + "번 단어 클릭");
        } catch(NotFoundMemberAacException e) {
            return ApiResponse.failedOf(e);
        }
    }
}
