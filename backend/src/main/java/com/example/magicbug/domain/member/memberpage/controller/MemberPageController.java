package com.example.magicbug.domain.member.memberpage.controller;

import com.example.magicbug.domain.member.memberpage.dto.response.MemberPageRes;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.service.MemberPageService;
import com.example.magicbug.global.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/member-page")
public class MemberPageController {

    private final MemberPageService memberPageService;

    // TODO: requestbody로 filname받아오기
    @PostMapping("/record")
    public ResponseEntity<ApiResponse<MemberPageRes>> saveRecording(
        @RequestParam Long memberId, // 나중에 토큰에서 가져오는걸로 변경
        @RequestParam Long pageId,
        @RequestParam String fileName
    ) {
        MemberPage memberPage = memberPageService.saveRecording(memberId, pageId, fileName);
        return ApiResponse.create(MemberPageRes.fromEntity(memberPage));
    }
}
