package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.entity.Aac;
import com.example.magicbug.domain.book.entity.Page;
import com.example.magicbug.domain.book.repository.AacRepository;
import com.example.magicbug.domain.book.repository.PageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class AacService {

    private final AacRepository aacRepository;
    private final PageRepository pageRepository;

    /**
     * 모든 AAC 목록 조회
     */
    @Transactional(readOnly = true)
    public List<Aac> getAllAacs() {
        log.info("모든 AAC 목록 조회");
        return aacRepository.findAll();
    }

    /**
     * AAC 목록 조회 (페이지 정보 포함) - N+1 방지
     */
    @Transactional(readOnly = true)
    public List<Aac> getAllAacsWithPages() {
        log.info("페이지 정보를 포함한 모든 AAC 목록 조회");
        return aacRepository.findAllWithPages();
    }

    /**
     * 특정 AAC 조회
     */
    @Transactional(readOnly = true)
    public Aac getAacById(Long aacId) {
        log.info("AAC 조회: ID = {}", aacId);
        return aacRepository.findById(aacId)
                .orElseThrow(() -> new IllegalArgumentException("AAC를 찾을 수 없습니다. ID: " + aacId));
    }

    /**
     * 특정 AAC의 페이지 목록 조회
     */
    @Transactional(readOnly = true)
    public Set<Page> getPagesByAacId(Long aacId) {
        log.info("AAC의 페이지 목록 조회: AAC ID = {}", aacId);

        Aac aac = aacRepository.findByIdWithPages(aacId)
                .orElseThrow(() -> new IllegalArgumentException("AAC를 찾을 수 없습니다. ID: " + aacId));

        log.info("AAC {}에 연결된 페이지 개수: {}", aacId, aac.getPages().size());
        return aac.getPages();
    }

    /**
     * AAC 이름으로 조회
     */
    @Transactional(readOnly = true)
    public Aac getAacByName(String name) {
        log.info("AAC 이름으로 조회: {}", name);
        return aacRepository.findByName(name)
                .orElseThrow(() -> new IllegalArgumentException("AAC를 찾을 수 없습니다. 이름: " + name));
    }

    /**
     * AAC 이름으로 검색 (부분 일치)
     */
    @Transactional(readOnly = true)
    public List<Aac> searchAacsByName(String name) {
        log.info("AAC 이름 검색: {}", name);
        return aacRepository.findByNameContainingIgnoreCaseOrderByName(name);
    }

    /**
     * URL로 AAC 조회
     */
    @Transactional(readOnly = true)
    public Aac getAacByUrl(String url) {
        log.info("URL로 AAC 조회: {}", url);
        return aacRepository.findByUrl(url)
                .orElseThrow(() -> new IllegalArgumentException("AAC를 찾을 수 없습니다. URL: " + url));
    }

    /**
     * 특정 페이지에 있는 AAC들 조회
     */
    @Transactional(readOnly = true)
    public List<Aac> getAacsByPageId(Long pageId) {
        log.info("페이지 ID로 AAC 조회: {}", pageId);

        // 페이지 존재 여부 확인
        if (!pageRepository.existsById(pageId)) {
            throw new IllegalArgumentException("페이지를 찾을 수 없습니다. ID: " + pageId);
        }

        return aacRepository.findAacsByPageId(pageId);
    }

    /**
     * 인기 AAC 조회 (많은 페이지에서 사용된 순)
     */
    @Transactional(readOnly = true)
    public List<Object[]> getPopularAacs() {
        log.info("인기 AAC 조회");
        return aacRepository.findPopularAacs();
    }

    /**
     * 사용되지 않는 AAC들 조회
     */
    @Transactional(readOnly = true)
    public List<Aac> getUnusedAacs() {
        log.info("사용되지 않는 AAC들 조회");
        return aacRepository.findUnusedAacs();
    }
}