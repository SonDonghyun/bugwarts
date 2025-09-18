package com.example.magicbug.domain.member.memberpage.dto.response;

import com.example.magicbug.domain.member.memberbook.entity.MemberBook;

public record TurnPageRes(
    Long bookId,
    int readPage,
    int progress,
    boolean completed
) {
    public static TurnPageRes from(MemberBook memberBook, int totalPages) {
        int progress = (int) ((memberBook.getReadPage() * 100.0) / totalPages);
        boolean completed = memberBook.isCompleted(totalPages);
        return new TurnPageRes(
            memberBook.getId().getBookId().getId(),
            memberBook.getReadPage(),
            progress,
            completed
        );
    }
}
