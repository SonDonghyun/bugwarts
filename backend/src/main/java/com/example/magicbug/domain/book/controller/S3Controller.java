// TEST
package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.service.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/s3")
class S3Controller {

    private final S3Service s3Service;

    @GetMapping("/presigned/download")
    public String getDownloadUrl(@RequestParam String fileName) {
        return s3Service.generateDownloadUrl(fileName);
    }

    @GetMapping("/presigned/upload")
    public String getUploadUrl(@RequestParam String fileName, @RequestParam String contentType) {
        return s3Service.generateUploadUrl(fileName, contentType);
    }
}

