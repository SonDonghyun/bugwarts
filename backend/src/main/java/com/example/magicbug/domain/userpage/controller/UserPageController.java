package com.example.magicbug.domain.userpage.controller;

import com.example.magicbug.domain.userpage.dto.response.UserPageRes;
import com.example.magicbug.domain.userpage.entity.UserPage;
import com.example.magicbug.domain.userpage.service.UserPageService;
import com.example.magicbug.global.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/user-page")
public class UserPageController {

    private final UserPageService userPageService;

    @PostMapping("/recording")
    public ResponseEntity<ApiResponse<UserPageRes>> saveRecording(
        @RequestParam Long userId, // 나중에 토큰에서 가져오는걸로 변경
        @RequestParam Long pageId,
        @RequestParam String fileName
    ) {
        UserPage userPage = userPageService.saveRecording(userId, pageId, fileName);
        return ApiResponse.create(UserPageRes.fromEntity(userPage));
    }
}
