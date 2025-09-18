package com.example.magicbug.domain.member.memberaac.controller;

import com.example.magicbug.domain.member.memberaac.service.MemberAacService;
import com.example.magicbug.global.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/member")
public class MemberAacController {

    private final MemberAacService memberAacService;

    @PatchMapping("/{memberId}/aacs/{aacId}/increase")
    public ResponseEntity<ApiResponse<Object>> increaseOne(
        @PathVariable Long memberId,
        @PathVariable Long aacId
    ) {
        memberAacService.increaseOne(memberId, aacId);
        return ApiResponse.ok("API 호출에 성공했습니다.");
    }
}
