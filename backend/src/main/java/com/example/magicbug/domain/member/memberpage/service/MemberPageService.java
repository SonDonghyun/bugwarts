package com.example.magicbug.domain.member.memberpage.service;

import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.page.repository.PageRepository;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.repository.MemberRepository;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.repository.MemberPageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberPageService {

    private final MemberPageRepository memberPageRepository;
    private final MemberRepository memberRepository;
    private final PageRepository pageRepository;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucketName;


    @Transactional
    public MemberPage saveRecordingByBookAndPageNumber(Long memberId, Long bookId, Integer pageNumber, String fileName) {
        Member user = memberRepository.findById(memberId)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 사용자입니다."));
        Page page = pageRepository.findByBook_IdAndPageNumber(bookId, pageNumber)
            .orElseThrow(() -> new IllegalArgumentException("해당 페이지가 없습니다."));

        String fileUrl = "https://" + bucketName + ".s3.amazonaws.com/녹음/" + fileName;

        return memberPageRepository.findByMemberAndPage(user, page)
            .map(mp -> { mp.updateUrl(fileUrl); return mp; })
            .orElseGet(() -> memberPageRepository.save(MemberPage.of(user, page, fileUrl)));
    }

    @Transactional(readOnly = true)
    public String getRecordingUrlByBookAndPageNumber(Long memberId, Long bookId, Integer pageNumber) {
        Member member = memberRepository.findById(memberId)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 사용자"));
        Page page = pageRepository.findByBook_IdAndPageNumber(bookId, pageNumber)
            .orElseThrow(() -> new IllegalArgumentException("페이지가 존재하지 않음"));

        return memberPageRepository.findByMemberAndPage(member, page)
            .map(MemberPage::getUrl)
            .orElse(null);
    }
}