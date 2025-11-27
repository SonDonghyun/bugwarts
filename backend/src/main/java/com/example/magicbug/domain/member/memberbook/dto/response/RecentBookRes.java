package com.example.magicbug.domain.member.memberbook.dto.response;

import com.example.magicbug.domain.member.memberbook.dto.RecommendBook;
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

    public static RecentBookRes from(RecommendBook recommendBook) {
        return new RecentBookRes(
            recommendBook.getBookId(),
            recommendBook.getTitle(),
            recommendBook.getCover(),
            recommendBook.getReadPage() == null ? 0 : recommendBook.getReadPage(),
            recommendBook.getTotalPage() == null ? 0 : recommendBook.getTotalPage(),
            recommendBook.getProgress() == null ? 0 : recommendBook.getProgress()
        );
    }
}