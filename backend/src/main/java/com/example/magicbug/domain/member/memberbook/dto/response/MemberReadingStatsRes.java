package com.example.magicbug.domain.member.memberbook.dto.response;

public record MemberReadingStatsRes(
    long completedCount,
    Long latestBookId,
    String latestTitle,
    String latestCover
) {}
