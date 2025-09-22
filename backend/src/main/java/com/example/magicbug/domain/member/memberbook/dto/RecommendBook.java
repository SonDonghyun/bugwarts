package com.example.magicbug.domain.member.memberbook.dto;

public interface RecommendBook {
    Long getBookId();
    String getTitle();
    String getCover();
    Integer getReadPage();   // null 가능 → 서비스에서 0으로 처리
    Integer getTotalPage();
    Integer getProgress();   // 0~100
}

