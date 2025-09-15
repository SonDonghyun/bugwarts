package com.example.magicbug.domain.member.memberbook.dto.response;

import com.example.magicbug.domain.member.memberbook.entity.MemberBook;

public record RecentBookRes(
    Long bookId,
    String title,
    String cover,
    int readPage,
    int totalPage,
    int progress
) {

    public static RecentBookRes from(MemberBook memberBook) {
        int read = memberBook.getReadPage();
        int total = memberBook.getBook().getTotalPage();
        int progress = (memberBook.getDoneAt() != null)
            ? 100
            : (int) ((read * 100.0) / total);

        return new RecentBookRes(
            memberBook.getBook().getId(),
            memberBook.getBook().getTitle(),
            memberBook.getBook().getCover(),
            read,
            total,
            progress
        );
    }
}