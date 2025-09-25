package com.example.magicbug.domain.member.memberpage.controller;

import com.example.magicbug.domain.member.memberpage.dto.response.MemberPageRes;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.service.MemberPageService;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.oauth2.dto.CustomUserDetail;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/member-page")
public class MemberPageController {

    private final MemberPageService memberPageService;

    @PostMapping("/record")
  public ResponseEntity<ApiResponse<MemberPageRes>> saveRecordingByNumber(
      @AuthenticationPrincipal CustomUserDetail customUserDetail,
      @RequestParam Long bookId,
      @RequestParam Integer pageNumber,
      @RequestParam String fileName
  ) {
              MemberPage memberPage = memberPageService
                      .saveRecordingByBookAndPageNumber(customUserDetail.id(), bookId, pageNumber, fileName);
              return ApiResponse.create(MemberPageRes.fromEntity(memberPage));
          }
}
