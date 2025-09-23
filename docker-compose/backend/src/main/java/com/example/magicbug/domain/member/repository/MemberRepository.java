package com.example.magicbug.domain.member.repository;

import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Long> {
    Optional<Member> findByEmail(String email);

    default Member getByEmail(String email) {
        return findByEmail(email)
            .orElseThrow(MemberNotFoundException::new);
    };

    default Member getById(long id) {
        return findById(id)
            .orElseThrow(MemberNotFoundException::new);
    };
}
