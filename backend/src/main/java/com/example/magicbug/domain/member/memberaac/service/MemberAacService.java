package com.example.magicbug.domain.member.memberaac.service;

import com.example.magicbug.domain.member.memberaac.exception.NotFoundMemberAacException;
import com.example.magicbug.domain.member.memberaac.repository.MemberAacRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberAacService {

    private final MemberAacRepository repository;

    @Transactional
    public void increaseOne(Long memberId, Long aacId) {
        increase(memberId, aacId, 1);
    }

    @Transactional
    public void increase(Long memberId, Long aacId, int delta) {
        try {
            repository.upsertAndReturn(memberId, aacId, delta);
        } catch (DataIntegrityViolationException e) {
            // FK 위반(부모 없음) 등 → 정책에 맞게 예외 변환
            throw new NotFoundMemberAacException(memberId, aacId);
        }
    }
}
