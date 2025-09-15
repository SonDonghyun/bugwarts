package com.example.magicbug.domain.member.memberbook.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.memberbook.exception.NotFoundMemberBookException;
import org.springframework.data.domain.Page;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import com.example.magicbug.domain.member.memberbook.entity.MemberBookId;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MemberBookRepository extends JpaRepository<MemberBook, MemberBookId> {

    @Query("SELECT COUNT(ub) FROM MemberBook ub " +
        "WHERE ub.member.id = :memberId AND ub.doneAt IS NOT NULL")
    long countCompletedBooks(Long memberId);

    @Query("SELECT ub.book FROM MemberBook ub " +
        "WHERE ub.member.id = :memberId AND ub.doneAt IS NOT NULL " +
        "ORDER BY ub.doneAt DESC LIMIT 1")
    Optional<Book> findLatestCompletedBook(Long memberId);

    Page<MemberBook> findByMemberIdOrderByCreatedAtDesc(Long memberId, Pageable pageable);

    Page<MemberBook> findByMemberIdAndDoneAtIsNotNullOrderByDoneAtDesc(Long memberId, Pageable pageable);

    default MemberBook getById(MemberBookId id) {
        return findById(id)
            .orElseThrow(() -> new NotFoundMemberBookException(id.getMemberId(), id.getBookId()));
    }
}
