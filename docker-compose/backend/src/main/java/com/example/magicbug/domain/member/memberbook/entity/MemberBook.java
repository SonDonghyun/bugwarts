package com.example.magicbug.domain.member.memberbook.entity;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.interaction.entity.Interaction;
import com.example.magicbug.domain.member.entity.Member;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberBook {

    @EmbeddedId
    private MemberBookId id;

    @Getter
    @Embeddable
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @EqualsAndHashCode
    public static class MemberBookId {
        @JoinColumn(name = "member_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
        private Member memberId;

        @JoinColumn(name = "book_id", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
        private Book bookId;

        private MemberBookId(Member memberId, Book bookId) {
            this.memberId = memberId;
            this.bookId = bookId;
        }

        public static MemberBookId of(Member member, Book book){
            return new MemberBookId(member, book);
        }
    }

    @Column(nullable = false)
    private int readPage;

    @Column(nullable = true)
    private LocalDateTime doneAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private MemberBook(Member member, Book book, int readPage) {
        this.id = MemberBookId.of(member, book);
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
