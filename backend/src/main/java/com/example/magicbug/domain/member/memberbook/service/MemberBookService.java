package com.example.magicbug.domain.member.memberbook.service;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.repository.BookRepository;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import com.example.magicbug.domain.member.memberbook.dto.RecommendBook;
import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.member.memberbook.dto.response.MemberReadingStatsRes;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook.MemberBookId;
import com.example.magicbug.domain.member.memberbook.repository.MemberBookRepository;
import com.example.magicbug.domain.member.repository.MemberRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MemberBookService {

    private final MemberBookRepository memberBookRepository;
    private final MemberRepository memberRepository;
    private final BookRepository bookRepository;

    public MemberReadingStatsRes getUserReadingStats(Long userId) {
        long completedCount = memberBookRepository.countCompletedBooks(userId);

        return memberBookRepository.findLatestCompletedBook(userId, PageRequest.of(0, 1))
            .stream().findFirst()
            .map(book -> new MemberReadingStatsRes(
                completedCount,
                book.getId(),
                book.getTitle(),
                book.getCover()
            ))
            .orElse(new MemberReadingStatsRes(completedCount, null, null, null));
    }

    public Page<RecentBookRes> getRecentBooks(Long userId, int page, int size) {
        Member member = memberRepository.findById(userId)
            .orElseThrow(MemberNotFoundException::new);

        Page<MemberBook> userBooks = memberBookRepository
            .findByIdMemberIdOrderByCreatedAtDesc(member, PageRequest.of(page, size));

        return userBooks.map(RecentBookRes::from);
    }

    public Page<RecentBookRes> getCompletedBooks(Long userId, int page, int size) {
        Member member = memberRepository.findById(userId)
            .orElseThrow(MemberNotFoundException::new);
        Page<MemberBook> completedBooks = memberBookRepository
            .findByIdMemberIdAndDoneAtIsNotNullOrderByDoneAtDesc(
                member, PageRequest.of(page, size)
            );

        return completedBooks.map(RecentBookRes::from);
    }

    @Transactional
    public void updateReadPage(Long memberId, Long bookId, int currentPage) {
        Book book = bookRepository.getById(bookId);
        Member member = memberRepository.findById(memberId).orElseThrow(MemberNotFoundException::new);

        MemberBook memberBook = memberBookRepository.getById(MemberBookId.of(member, book));

        if (currentPage > memberBook.getReadPage()) {
            memberBook.updateReadPage(currentPage);
        }

        if (memberBook.isCompleted(book.getTotalPage()) && memberBook.getDoneAt() == null) {
            memberBook.markAsCompleted();
        }
    }

    // TODO: 인덱스 추가해서 성능 비교
    @Transactional
    public Page<RecentBookRes> getRecommendBooks(Long memberId, int page, int size) {
        memberRepository.findById(memberId)
            .orElseThrow(MemberNotFoundException::new);

        Page<RecommendBook> recommendedBooks = memberBookRepository
            .recommendByAac(memberId, PageRequest.of(page, size));

        return recommendedBooks.map(RecentBookRes::from);
    }
}
