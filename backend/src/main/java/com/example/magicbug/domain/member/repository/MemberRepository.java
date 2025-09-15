package com.example.magicbug.domain.member.repository;

import com.example.magicbug.domain.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Long> {

}
