package com.example.magicbug.global.security.jwt.entity;

public record IssuedTokens(
    String access,
    String refresh,
    String accessJti,
    String refreshJti
) {

}
