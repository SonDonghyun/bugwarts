package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.dto.response.PresignedUrlRes;
import com.example.magicbug.domain.book.service.S3Service;
import com.example.magicbug.global.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/books")
@RequiredArgsConstructor
public class PageController {

    private final S3Service s3Service;

    // 음성 녹음 URL 호출
    @GetMapping("/presigned/upload")
    public ResponseEntity<ApiResponse<PresignedUrlRes>> getUploadUrl(@RequestParam String fileName, @RequestParam String contentType) {
        PresignedUrlRes res = s3Service.generateUploadUrl(fileName, contentType);
        return ApiResponse.ok(res);
    }

}
