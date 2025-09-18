package com.example.magicbug.domain.member.memberaac.repository;

import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import com.example.magicbug.domain.member.memberaac.entity.MemberAac;
import com.example.magicbug.domain.member.memberaac.entity.MemberAac.MemberAacId;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface MemberAacRepository extends JpaRepository<MemberAac, MemberAacId> {

    Optional<MemberAac> findByMember_IdAndAac_Id(Long memberId, Long aacId);

    default MemberAac getByMember_IdAndAac_Id(MemberAacId id) {
        return findById(id)
            .orElseThrow(MemberNotFoundException::new);
    };

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = """
        INSERT INTO member_aac(member_id, aac_id, click_count)
        VALUES (:memberId, :aacId, :delta)
        ON CONFLICT (member_id, aac_id)
        DO UPDATE SET click_count = member_aac.click_count + EXCLUDED.click_count
    """, nativeQuery = true)
    Integer upsertAndReturn(@Param("memberId") Long memberId,
        @Param("aacId") Long aacId,
        @Param("delta") int delta);
}
