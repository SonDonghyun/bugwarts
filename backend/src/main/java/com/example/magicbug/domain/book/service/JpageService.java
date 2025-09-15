package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.entity.Aac;
import com.example.magicbug.domain.book.entity.Jpage;
import com.example.magicbug.domain.book.repository.AacRepository;
import com.example.magicbug.domain.book.repository.JpageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class JpageService {

    private final JpageRepository jpageRepository;
    private final AacRepository aacRepository;

    /**
     * 모든 Jpage 목록 조회
     */
    @Transactional(readOnly = true)
    public List<Jpage> getAllJpages() {
        log.info("모든 Jpage 목록 조회");
        return jpageRepository.findAll();
    }

    /**
     * 특정 Jpage의 AAC 목록 조회
     */
    @Transactional(readOnly = true)
    public List<Jpage.AacInfo> getAacsByJpageId(Long jpageId) {
        log.info("Jpage의 AAC 목록 조회: Jpage ID = {}", jpageId);

        Jpage jpage = jpageRepository.findById(jpageId)
                .orElseThrow(() -> new IllegalArgumentException("Jpage를 찾을 수 없습니다. ID: " + jpageId));

        List<Jpage.AacInfo> aacs = jpage.getAacs();
        log.info("Jpage {}에 저장된 AAC 개수: {}", jpageId, aacs.size());

        return aacs;
    }

    /**
     * 특정 AAC ID를 가진 Jpage들 조회
     */
    @Transactional(readOnly = true)
    public List<Jpage> getJpagesByAacId(Long aacId) {
        log.info("AAC ID로 Jpage 조회: {}", aacId);
        return jpageRepository.findByAacId(aacId);
    }

    /**
     * 특정 AAC 이름을 가진 Jpage들 조회
     */
    @Transactional(readOnly = true)
    public List<Jpage> getJpagesByAacName(String aacName) {
        log.info("AAC 이름으로 Jpage 조회: {}", aacName);
        return jpageRepository.findByAacName(aacName);
    }
}