package com.example.magicbug.domain.member.memberbook.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook.MemberBookId;
import com.example.magicbug.domain.member.memberbook.exception.NotFoundMemberBookException;
import org.springframework.data.domain.Page;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MemberBookRepository extends JpaRepository<MemberBook, MemberBookId> {

    @Query("SELECT COUNT(ub) FROM MemberBook ub " +
        "WHERE ub.id.memberId.id = :memberId AND ub.doneAt IS NOT NULL")
    long countCompletedBooks(Long memberId);

    @Query("SELECT ub.id.bookId FROM MemberBook ub " +
        "WHERE ub.id.memberId.id = :memberId AND ub.doneAt IS NOT NULL " +
        "ORDER BY ub.doneAt DESC")
    Page<Book> findLatestCompletedBook(Long memberId, Pageable pageable);

    Page<MemberBook> findByIdMemberIdOrderByCreatedAtDesc(Member member, Pageable pageable);

    Page<MemberBook> findByIdMemberIdAndDoneAtIsNotNullOrderByDoneAtDesc(Member member, Pageable pageable);

    default MemberBook getById(MemberBookId id) {
        return findById(id)
            .orElseThrow(() -> new NotFoundMemberBookException(id.getMemberId().getId(), id.getBookId().getId()));
    }
}
