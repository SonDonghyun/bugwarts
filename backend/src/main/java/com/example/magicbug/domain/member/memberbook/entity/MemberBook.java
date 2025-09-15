package com.example.magicbug.domain.member.memberbook.entity;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberBook {

    @EmbeddedId
    private MemberBookId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("memberId")
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("bookId")
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(nullable = false)
    private int readPage;

    private LocalDateTime doneAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private MemberBook(Member member, Book book, int readPage) {
        this.id = new MemberBookId(member.getId(), book.getId());
        this.member = member;
        this.book = book;
        this.readPage = readPage;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public static MemberBook of(Member member, Book book, int readPage) {
        return new MemberBook(member, book, readPage);
    }

    public void markAsCompleted() {
        if (this.doneAt == null) {
            this.doneAt = LocalDateTime.now();
        }
    }

    public boolean isCompleted(int totalPages) {
        return this.readPage >= totalPages;
    }

    public void updateReadPage(int page) {
        this.readPage = page;
        this.updatedAt = LocalDateTime.now();
    }
}
