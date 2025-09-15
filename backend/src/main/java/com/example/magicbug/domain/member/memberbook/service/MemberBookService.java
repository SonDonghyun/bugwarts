package com.example.magicbug.domain.member.memberbook.service;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.repository.BookRepository;
import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.member.memberbook.dto.response.MemberReadingStatsRes;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import com.example.magicbug.domain.member.memberbook.entity.MemberBookId;
import com.example.magicbug.domain.member.memberbook.repository.MemberBookRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MemberBookService {

    private final MemberBookRepository memberBookRepository;
    private final BookRepository bookRepository;

    public MemberReadingStatsRes getUserReadingStats(Long userId) {
        long completedCount = memberBookRepository.countCompletedBooks(userId);

        return memberBookRepository.findLatestCompletedBook(userId)
            .map(book -> new MemberReadingStatsRes(
                completedCount,
                book.getId(),
                book.getTitle(),
                book.getCover()
            ))
            .orElse(new MemberReadingStatsRes(completedCount, null, null, null));
    }

    public Page<RecentBookRes> getRecentBooks(Long userId, int page, int size) {
        Page<MemberBook> userBooks = memberBookRepository.findByMemberIdOrderByCreatedAtDesc(
            userId,
            PageRequest.of(page, size)
        );
        return userBooks.map(RecentBookRes::from);
    }

    public Page<RecentBookRes> getCompletedBooks(Long userId, int page, int size) {
        Page<MemberBook> completedBooks = memberBookRepository
            .findByMemberIdAndDoneAtIsNotNullOrderByDoneAtDesc(
                userId, PageRequest.of(page, size)
            );

        return completedBooks.map(RecentBookRes::from);
    }

    @Transactional
    public void updateReadPage(Long memberId, Long bookId, int currentPage) {
        Book book = bookRepository.getById(bookId);
        MemberBook memberBook = memberBookRepository.getById(new MemberBookId(memberId, bookId));

        if (currentPage > memberBook.getReadPage()) {
            memberBook.updateReadPage(currentPage);
        }

        if (memberBook.isCompleted(book.getTotalPage()) && memberBook.getDoneAt() == null) {
            memberBook.markAsCompleted();
        }
    }
}


