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
        int total = memberBook.getId().getBookId().getTotalPage();
        int progress = (memberBook.getDoneAt() != null)
            ? 100
            : (int) ((read * 100.0) / total);

        return new RecentBookRes(
            memberBook.getId().getBookId().getId(),
            memberBook.getId().getBookId().getTitle(),
            memberBook.getId().getBookId().getCover(),
            read,
            total,
            progress
        );
    }
}