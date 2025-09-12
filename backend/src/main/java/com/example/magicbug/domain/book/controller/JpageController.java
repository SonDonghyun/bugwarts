package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.entity.Jpage;
import com.example.magicbug.domain.book.service.JpageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jpages")
@RequiredArgsConstructor
@Slf4j
public class JpageController {

    private final JpageService jpageService;

    /**
     * 모든 Jpage 목록 조회
     */
    @GetMapping
    public ResponseEntity<List<Jpage>> getAllJpages() {
        List<Jpage> jpages = jpageService.getAllJpages();
        return ResponseEntity.ok(jpages);
    }

    /**
     * 특정 Jpage의 AAC 목록 조회
     */
    @GetMapping("/{jpageId}/aacs")
    public ResponseEntity<List<Jpage.AacInfo>> getAacsByJpageId(@PathVariable Long jpageId) {
        List<Jpage.AacInfo> aacs = jpageService.getAacsByJpageId(jpageId);
        return ResponseEntity.ok(aacs);
    }

    /**
     * 특정 AAC ID를 가진 Jpage들 조회
     */
    @GetMapping("/by-aac/{aacId}")
    public ResponseEntity<List<Jpage>> getJpagesByAacId(@PathVariable Long aacId) {
        List<Jpage> jpages = jpageService.getJpagesByAacId(aacId);
        return ResponseEntity.ok(jpages);
    }

    /**
     * 특정 AAC 이름을 가진 Jpage들 조회
     */
    @GetMapping("/by-aac-name/{aacName}")
    public ResponseEntity<List<Jpage>> getJpagesByAacName(@PathVariable String aacName) {
        List<Jpage> jpages = jpageService.getJpagesByAacName(aacName);
        return ResponseEntity.ok(jpages);
    }
}