package com.example.magicbug.domain.member.memberpage.repository;

import com.example.magicbug.domain.member.memberpage.entity.MemberPage.MemberPageId;
import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.exception.NotFoundMemberPageException;
import io.micrometer.common.lang.NonNull;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MemberPageRepository extends JpaRepository<MemberPage, MemberPageId> {

    Optional<MemberPage> findByMemberAndPage(Member user, Page page);

    default MemberPage getByMemberAndPage(@NonNull Member user, @NonNull Page page) {
        return findByMemberAndPage(user, page)
            .orElseThrow(() -> new NotFoundMemberPageException(user.getId(), page.getId()));
    }

    @Query("""
        SELECT COUNT(mp)
        FROM MemberPage mp
        WHERE mp.member.id = :memberId
          AND mp.page.book.id = :bookId
          AND mp.page.readingSentence IS NOT NULL
          AND mp.url IS NOT NULL
    """)
    long countRecordedPagesForBook(@Param("memberId") Long memberId,
        @Param("bookId") Long bookId);

}
