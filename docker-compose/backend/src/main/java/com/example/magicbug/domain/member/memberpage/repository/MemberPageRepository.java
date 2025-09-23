package com.example.magicbug.domain.member.memberpage.repository;

import com.example.magicbug.domain.member.memberpage.entity.MemberPage.MemberPageId;
import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.exception.NotFoundMemberPageException;
import io.micrometer.common.lang.NonNull;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberPageRepository extends JpaRepository<MemberPage, MemberPageId> {

    Optional<MemberPage> findByMemberAndPage(Member user, Page page);

    default MemberPage getByMemberAndPage(@NonNull Member user, @NonNull Page page) {
        return findByMemberAndPage(user, page)
            .orElseThrow(() -> new NotFoundMemberPageException(user.getId(), page.getId()));
    }

}
