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
public class PageService {

    private final PageRepository pageRepository;
    private final AacRepository aacRepository;

    /**
     * 모든 페이지 목록 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getAllPages() {
        log.info("모든 페이지 목록 조회");
        return pageRepository.findAll();
    }

    /**
     * 페이지 목록 조회 (AAC 정보 포함) - N+1 방지
     */
    @Transactional(readOnly = true)
    public List<Page> getAllPagesWithAacs() {
        log.info("AAC 정보를 포함한 모든 페이지 목록 조회");
        return pageRepository.findAllWithAacs();
    }

    /**
     * 특정 페이지 조회
     */
    @Transactional(readOnly = true)
    public Page getPageById(Long pageId) {
        log.info("페이지 조회: ID = {}", pageId);
        return pageRepository.findById(pageId)
                .orElseThrow(() -> new IllegalArgumentException("페이지를 찾을 수 없습니다. ID: " + pageId));
    }

    /**
     * 특정 페이지의 AAC 목록 조회
     */
    @Transactional(readOnly = true)
    public Set<Aac> getAacsByPageId(Long pageId) {
        log.info("페이지의 AAC 목록 조회: 페이지 ID = {}", pageId);

        Page page = pageRepository.findByIdWithAacs(pageId)
                .orElseThrow(() -> new IllegalArgumentException("페이지를 찾을 수 없습니다. ID: " + pageId));

        log.info("페이지 {}에 연결된 AAC 개수: {}", pageId, page.getAacs().size());
        return page.getAacs();
    }

    /**
     * 페이지 번호로 페이지 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getPagesByPageNumber(int pageNumber) {
        log.info("페이지 번호로 조회: {}", pageNumber);
        return pageRepository.findByPageNumberOrderById(pageNumber);
    }

    /**
     * 페이지 번호 범위로 페이지 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getPagesByPageNumberRange(int startPage, int endPage) {
        log.info("페이지 번호 범위 조회: {} ~ {}", startPage, endPage);
        return pageRepository.findByPageNumberBetweenOrderByPageNumber(startPage, endPage);
    }

    /**
     * 내용으로 페이지 검색
     */
    @Transactional(readOnly = true)
    public List<Page> searchPagesByContent(String content) {
        log.info("페이지 내용 검색: {}", content);
        return pageRepository.findByContentContainingIgnoreCaseOrderById(content);
    }

    /**
     * 특정 AAC를 가진 페이지들 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getPagesByAacId(Long aacId) {
        log.info("AAC ID로 페이지 조회: {}", aacId);

        // AAC 존재 여부 확인
        if (!aacRepository.existsById(aacId)) {
            throw new IllegalArgumentException("AAC를 찾을 수 없습니다. ID: " + aacId);
        }

        return pageRepository.findPagesByAacId(aacId);
    }

    /**
     * 특정 AAC 이름을 가진 페이지들 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getPagesByAacName(String aacName) {
        log.info("AAC 이름으로 페이지 조회: {}", aacName);
        return pageRepository.findPagesByAacName(aacName);
    }

    /**
     * AAC가 있는 페이지들만 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getPagesWithAacs() {
        log.info("AAC가 있는 페이지들 조회");
        return pageRepository.findPagesWithAacs();
    }

    /**
     * AAC가 없는 페이지들만 조회
     */
    @Transactional(readOnly = true)
    public List<Page> getPagesWithoutAacs() {
        log.info("AAC가 없는 페이지들 조회");
        return pageRepository.findPagesWithoutAacs();
    }
}
